-- MASQUE - Mise à jour 06 : vocal et points des jeux (à exécuter UNE SEULE FOIS)
alter table public.messages add column vocal boolean not null default false;
alter table public.discussions add column dernier_jeu timestamptz;
alter table public.signalements add column vocaux json;

-- Les vocaux sont effacés en même temps que leurs messages
create table public.vocaux (
  message_id bigint primary key references public.messages(id) on delete cascade,
  discussion_id uuid not null,
  son text not null
);
alter table public.vocaux enable row level security;
create policy "ecouter mes vocaux" on public.vocaux
  for select to authenticated using (public.est_membre(discussion_id));
grant select on public.vocaux to authenticated;

-- Le seuil (40) reste dans la base : le site reçoit seulement oui ou non
create function public.vocal_ouvert(p_discussion uuid)
returns boolean language sql security definer set search_path = '' as $$
  select exists (select 1 from public.discussions
    where id = p_discussion and active and points >= 40 and auth.uid() in (user_a, user_b));
$$;

create function public.envoyer_vocal(p_discussion uuid, p_son text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_auteur smallint;
  v_points int;
  v_id bigint;
begin
  select case when user_a = auth.uid() then 1 else 2 end, points into v_auteur, v_points
    from public.discussions
    where id = p_discussion and active and auth.uid() in (user_a, user_b) for update;
  if v_auteur is null then raise exception 'Discussion terminée'; end if;
  if v_points < 40 then raise exception 'Vous ne vous connaissez pas encore assez pour ça.'; end if;
  if p_son is null or p_son not like 'data:audio/%' or length(p_son) > 400000 then
    raise exception 'Vocal trop long ou illisible';
  end if;
  if (select count(*) from public.messages
      where discussion_id = p_discussion and auteur = v_auteur and vocal) >= 3 then
    raise exception 'Vous avez déjà beaucoup utilisé ça ensemble.';
  end if;
  insert into public.messages (discussion_id, auteur, contenu, vocal)
    values (p_discussion, v_auteur, '🎤 Message vocal', true) returning id into v_id;
  insert into public.vocaux values (v_id, p_discussion, p_son);
  update public.discussions set points = points + 1 where id = p_discussion;
end;
$$;

-- Points d'une partie : une seule fois toutes les 20 secondes
create function public.points_jeu(p_discussion uuid, p_jeu text)
returns void language sql security definer set search_path = '' as $$
  update public.discussions set dernier_jeu = now(),
    points = points + case p_jeu when 'questions' then 2 when 'verite' then 3 else 5 end
  where id = p_discussion and active and auth.uid() in (user_a, user_b)
    and (dernier_jeu is null or dernier_jeu < now() - interval '20 seconds');
$$;

-- Un signalement garde aussi les vocaux comme preuve
create function public.garder_vocaux()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.vocaux := (select json_agg(v) from public.vocaux v where v.discussion_id = new.discussion_id);
  return new;
end;
$$;
create trigger signalement_vocaux before insert on public.signalements
  for each row execute function public.garder_vocaux();

revoke execute on function public.vocal_ouvert(uuid), public.envoyer_vocal(uuid, text),
  public.points_jeu(uuid, text), public.garder_vocaux() from public, anon;
grant execute on function public.vocal_ouvert(uuid), public.envoyer_vocal(uuid, text),
  public.points_jeu(uuid, text) to authenticated;
