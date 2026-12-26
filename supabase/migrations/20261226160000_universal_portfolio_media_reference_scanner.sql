-- Universal portfolio media reference scanner.
-- Deletion is allowed only after this function confirms that no public-schema
-- text/JSON field contains the object path. The function returns metadata only.
create or replace function public.find_portfolio_media_references(p_media_path text)
returns table(schema_name text, table_name text, column_name text, reference_count bigint)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  c record;
  n bigint;
begin
  if auth.uid() is null or not exists (
    select 1 from public.admin_users au where au.user_id = auth.uid()
  ) then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  if p_media_path is null or length(p_media_path) < 8 or length(p_media_path) > 1024 then
    raise exception 'Invalid media path' using errcode = '22023';
  end if;

  for c in
    select cols.table_schema, cols.table_name, cols.column_name
    from information_schema.columns cols
    join information_schema.tables tabs
      on tabs.table_schema = cols.table_schema and tabs.table_name = cols.table_name
    where cols.table_schema = 'public'
      and tabs.table_type = 'BASE TABLE'
      and cols.data_type in ('text', 'character varying', 'character', 'json', 'jsonb', 'ARRAY')
      and not (cols.table_name = 'admin_users' and cols.column_name = 'user_id')
  loop
    execute format(
      'select count(*) from %I.%I where strpos(coalesce(%I::text, ''''), $1) > 0',
      c.table_schema, c.table_name, c.column_name
    ) into n using p_media_path;

    if n > 0 then
      schema_name := c.table_schema;
      table_name := c.table_name;
      column_name := c.column_name;
      reference_count := n;
      return next;
    end if;
  end loop;
end;
$$;

revoke all on function public.find_portfolio_media_references(text) from public, anon;
grant execute on function public.find_portfolio_media_references(text) to authenticated;
