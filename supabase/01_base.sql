-- MASQUE - Mise à jour 01 : rencontre au hasard et chat texte
-- À exécuter UNE SEULE FOIS dans Supabase > SQL Editor.

-- 1. TABLES
create table public.file_attente (
  user_id uuid primary key references auth.users(id) on delete cascade,
  vu_le timestamptz not null default now()
);

create table public.discussions (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references auth.users(id) on delete cascade,
  user_b uuid not null references auth.users(id) on delete cascade,
  pseudo_a text not null,
  pseudo_b text not null,
  points int not null default 0,
  active boolean not null default true,
  cree_le timestamptz not null default now()
);

-- auteur : 1 ou 2 (la personne), 0 (le site). Jamais d'identifiant visible.
create table public.messages (
  id bigint generated always as identity primary key,
  discussion_id uuid not null references public.discussions(id) on delete cascade,
  auteur smallint not null,
  contenu text not null,
  cree_le timestamptz not null default now()
);

-- 2. SÉCURITÉ : personne ne touche aux tables directement
alter table public.file_attente enable row level security;
alter table public.discussions enable row level security;
alter table public.messages enable row level security;

create function public.est_membre(p_discussion uuid)
returns boolean language sql security definer set search_path = '' as $$
  select exists (
    select 1 from public.discussions
    where id = p_discussion and auth.uid() in (user_a, user_b)
  );
$$;

create policy "lire mes discussions" on public.messages
  for select to authenticated using (public.est_membre(discussion_id));
grant select on public.messages to authenticated;

-- 3. PSEUDOS AU HASARD
create function public.pseudo_hasard()
returns text language sql volatile set search_path = '' as $$
  select (array['Tonton','Tata','Mama','Docteur','Chef','Kofi','Ama','Komla','Fatou','Moussa','Chidi','Zola'])[1 + floor(random()*12)::int]
    || ' ' ||
    (array['Piment','Alloco','Akassa','Sans-Réseau','la Boss','Batterie 2%','Sans Forfait','Dort Debout','Boss du Maquis','Tam-Tam','Wifi','Baobab'])[1 + floor(random()*12)::int];
$$;

-- 4. TROUVER UN INCONNU (le site rappelle cette fonction tant qu'on attend)
create function public.chercher_inconnu()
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

  select * into v_d from public.discussions
    where active and v_moi in (user_a, user_b) limit 1;

  if v_d.id is null then
    select user_id into v_autre from public.file_attente
      where user_id <> v_moi and vu_le > now() - interval '10 seconds'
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

-- 5. ENVOYER UN MESSAGE (sans lien, 500 caractères maximum, anti-spam)
create function public.envoyer_message(p_discussion uuid, p_texte text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_auteur smallint;
  v_texte text := btrim(p_texte);
begin
  select case when user_a = auth.uid() then 1 else 2 end into v_auteur
    from public.discussions
    where id = p_discussion and active and auth.uid() in (user_a, user_b)
    for update;

  if v_auteur is null then raise exception 'Discussion terminée'; end if;
  if v_texte is null or length(v_texte) not between 1 and 500 then
    raise exception 'Message vide ou trop long';
  end if;
  if v_texte ~* '(https?://|www\.|[a-z0-9-]+\.(com|fr|io|net|org|bj|me|gg)\y)' then
    raise exception 'Les liens ne sont pas autorisés';
  end if;
  if (select count(*) from public.messages
      where discussion_id = p_discussion and auteur = v_auteur
        and cree_le > now() - interval '5 seconds') >= 5 then
    raise exception 'Doucement, trop de messages';
  end if;

  insert into public.messages (discussion_id, auteur, contenu)
    values (p_discussion, v_auteur, v_texte);
  update public.discussions set points = points + 1 where id = p_discussion;
end;
$$;

-- 6. QUITTER / SUIVANT
create function public.quitter()
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.file_attente where user_id = auth.uid();
  with fermees as (
    update public.discussions set active = false
    where active and auth.uid() in (user_a, user_b)
    returning id
  )
  insert into public.messages (discussion_id, auteur, contenu)
    select id, 0, 'quitte' from fermees;
end;
$$;

-- 7. DROITS : réservé aux visiteurs connectés (même anonymes)
revoke execute on function public.est_membre(uuid), public.chercher_inconnu(),
  public.envoyer_message(uuid, text), public.quitter() from public, anon;
grant execute on function public.est_membre(uuid), public.chercher_inconnu(),
  public.envoyer_message(uuid, text), public.quitter() to authenticated;

-- 8. TEMPS RÉEL
alter publication supabase_realtime add table public.messages;
