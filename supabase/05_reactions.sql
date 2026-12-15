-- MASQUE - Mise à jour 05 : réactions et réponses (à exécuter UNE SEULE FOIS)
alter table public.messages
  add column reponse_a bigint references public.messages(id) on delete set null,
  add column reactions jsonb not null default '{}';

drop function public.envoyer_message(uuid, text);
create function public.envoyer_message(p_discussion uuid, p_texte text, p_reponse bigint default null)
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

  insert into public.messages (discussion_id, auteur, contenu, reponse_a)
    values (p_discussion, v_auteur, v_texte,
      (select id from public.messages where id = p_reponse and discussion_id = p_discussion));
  update public.discussions set points = points + 1 where id = p_discussion;
end;
$$;

create function public.reagir(p_message bigint, p_emoji text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_slot text;
begin
  if p_emoji not in ('','😂','❤️','🔥','🌶️','👏🏾','💀') then
    raise exception 'Réaction inconnue';
  end if;
  select case when d.user_a = auth.uid() then '1' else '2' end into v_slot
    from public.messages m join public.discussions d on d.id = m.discussion_id
    where m.id = p_message and d.active and auth.uid() in (d.user_a, d.user_b);
  if v_slot is null then raise exception 'Discussion terminée'; end if;

  update public.messages set reactions = case when p_emoji = '' then reactions - v_slot
    else reactions || jsonb_build_object(v_slot, p_emoji) end
  where id = p_message;
end;
$$;

revoke execute on function public.envoyer_message(uuid, text, bigint), public.reagir(bigint, text) from public, anon;
grant execute on function public.envoyer_message(uuid, text, bigint), public.reagir(bigint, text) to authenticated;
