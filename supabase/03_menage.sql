-- MASQUE - Mise à jour 03 : effacer les traces (à exécuter UNE SEULE FOIS)
create extension if not exists pg_cron;

create function public.menage()
returns void language plpgsql security definer set search_path = '' as $$
begin
  -- discussions abandonnées (pages fermées) : aucune activité depuis 2 heures
  update public.discussions d set active = false
  where d.active and d.cree_le < now() - interval '2 hours'
    and not exists (select 1 from public.messages m
      where m.discussion_id = d.id and m.cree_le > now() - interval '2 hours');

  -- discussions terminées depuis 10 minutes : effacées avec leurs messages
  delete from public.discussions d
  where not d.active and d.cree_le < now() - interval '10 minutes'
    and not exists (select 1 from public.messages m
      where m.discussion_id = d.id and m.cree_le > now() - interval '10 minutes');

  -- preuves des signalements : gardées 30 jours
  delete from public.signalements where cree_le < now() - interval '30 days';
  delete from public.file_attente where vu_le < now() - interval '1 hour';
end;
$$;
revoke execute on function public.menage() from public, anon, authenticated;

-- toutes les 5 minutes
select cron.schedule('masque-menage', '*/5 * * * *', 'select public.menage()');
