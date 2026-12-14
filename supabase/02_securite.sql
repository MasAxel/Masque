-- MASQUE - Mise à jour 02 : signalement et blocage (à exécuter UNE SEULE FOIS)
create table public.signalements (
  id bigint generated always as identity primary key,
  discussion_id uuid not null,
  auteur uuid not null,
  cible uuid not null,
  motif text not null check (motif in ('insultes','spam','sexuel','arnaque','autre')),
  extrait json,
  cree_le timestamptz not null default now(),
  unique (discussion_id, auteur)
);
create table public.blocages (
  bloqueur uuid not null,
  bloque uuid not null,
  primary key (bloqueur, bloque)
);
create table public.bannis (
  user_id uuid primary key,
  cree_le timestamptz not null default now()
);
alter table public.signalements enable row level security;
alter table public.blocages enable row level security;
alter table public.bannis enable row level security;

create function public.signaler(p_discussion uuid, p_motif text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_moi uuid := auth.uid();
  v_cible uuid;
begin
  select case when user_a = v_moi then user_b else user_a end into v_cible
    from public.discussions where id = p_discussion and v_moi in (user_a, user_b);
  if v_cible is null then raise exception 'Discussion introuvable'; end if;

  -- garde les 30 derniers messages comme preuve
  insert into public.signalements (discussion_id, auteur, cible, motif, extrait)
  values (p_discussion, v_moi, v_cible, p_motif,
    (select json_agg(t order by t.id) from (
       select id, auteur, contenu, cree_le from public.messages
       where discussion_id = p_discussion order by id desc limit 30) t))
  on conflict (discussion_id, auteur) do nothing;

  insert into public.blocages values (v_moi, v_cible) on conflict do nothing;
  perform public.quitter();

  -- 3 personnes différentes : accès suspendu
  if (select count(distinct auteur) from public.signalements where cible = v_cible) >= 3 then
    insert into public.bannis (user_id) values (v_cible) on conflict do nothing;
    delete from public.file_attente where user_id = v_cible;
    update public.discussions set active = false where active and v_cible in (user_a, user_b);
  end if;
end;
$$;
revoke execute on function public.signaler(uuid, text) from public, anon;
grant execute on function public.signaler(uuid, text) to authenticated;

create or replace function public.chercher_inconnu()
returns json language plpgsql security definer set search_path = '' as $$
declare
  v_moi uuid := auth.uid();
  v_autre uuid;
  v_d public.discussions;
  v_a text;
  v_b text;
begin
  if v_moi is null then raise exception 'Non connecté'; end if;
  -- une seule mise en relation à la fois : jamais trois personnes ensemble
  perform pg_advisory_xact_lock(1001);
  if exists (select 1 from public.bannis where user_id = v_moi) then
    raise exception 'Ton accès est suspendu après plusieurs signalements';
  end if;

  select * into v_d from public.discussions
    where active and v_moi in (user_a, user_b) limit 1;

  if v_d.id is null then
    select f.user_id into v_autre from public.file_attente f
      where f.user_id <> v_moi and f.vu_le > now() - interval '10 seconds'
        and not exists (select 1 from public.bannis x where x.user_id = f.user_id)
        and not exists (select 1 from public.blocages b
          where (b.bloqueur = v_moi and b.bloque = f.user_id)
             or (b.bloqueur = f.user_id and b.bloque = v_moi))
      order by random() limit 1;

    if v_autre is null then
      insert into public.file_attente (user_id) values (v_moi)
        on conflict (user_id) do update set vu_le = now();
      return null;
    end if;

    v_a := public.pseudo_hasard();
    loop
      v_b := public.pseudo_hasard();
      exit when v_b <> v_a;
    end loop;

    insert into public.discussions (user_a, user_b, pseudo_a, pseudo_b)
      values (v_autre, v_moi, v_a, v_b) returning * into v_d;
    delete from public.file_attente where user_id in (v_moi, v_autre);
  end if;

  return json_build_object(
    'discussion_id', v_d.id,
    'moi', case when v_d.user_a = v_moi then 1 else 2 end,
    'mon_pseudo', case when v_d.user_a = v_moi then v_d.pseudo_a else v_d.pseudo_b end,
    'son_pseudo', case when v_d.user_a = v_moi then v_d.pseudo_b else v_d.pseudo_a end
  );
end;
$$;

