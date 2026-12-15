-- MASQUE - Mise à jour 04 : liste complète des pseudos
create or replace function public.pseudo_hasard()
returns text language plpgsql volatile set search_path = '' as $$
declare
  debuts text[] := array['Tonton','Tata','Mama','Papa','Docteur','Chef','Maître','Doyen',
    'Koffi','Kossi','Komlan','Sènan','Sèdjro','Mahoutin','Fifamè','Yélian','Ablavi','Afi','Akossiwa','Edem','Mawuli','Sélom',
    'Kouassi','Kouamé','Yao','Aya','Adjoua','Affoué','Moussa','Fatou','Awa','Aminata','Mamadou','Ousmane','Khady','Coumba','Modou',
    'Chidi','Emeka','Ngozi','Amara','Tunde','Bola','Femi','Ifeoma','Zainab','Manga','Ekwalla','Ngo','Etoga',
    'Mbala','Nsimba','Nzuzi','Mpiana','Baraka','Zawadi','Juma','Amani','Neema','Imani',
    'Sipho','Thabo','Zola','Lindiwe','Nandi','Ama','Kwame','Abena','Esi','Sékou','Djénéba','Issa'];
  fins text[] := array['Piment','Alloco','Akassa','Sans-Réseau','la Boss','Batterie 2%','Sans Forfait',
    'Dort Debout','Boss du Maquis','Tam-Tam','Wifi','Baobab','Gari','Mangue','Zémidjan','Wagasi',
    'Double Sauce','Toujours en Retard','Crédit Zéro','Bissap','Attiéké','Klaxon'];
begin
  return debuts[1 + floor(random() * cardinality(debuts))::int] || ' ' ||
         fins[1 + floor(random() * cardinality(fins))::int];
end;
$$;
