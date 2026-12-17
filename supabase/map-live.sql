-- Live editing of the Hive map (her, 18 Dec 00:16: "if someone else is placing them i don't see their changes unless
-- I refresh"): the site hears every change to the map's elements, lake pieces and lake corners at once. Who may read or
-- change them stays as their own rules say.
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'map_elements') then
    alter publication supabase_realtime add table map_elements;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'lake_pieces') then
    alter publication supabase_realtime add table lake_pieces;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'lake_corners') then
    alter publication supabase_realtime add table lake_corners;
  end if;
end $$;
