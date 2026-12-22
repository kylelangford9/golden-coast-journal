-- Full-archive story search for The Golden Coast Journal. The search page used
-- to filter the newest 50 stories in memory, so most of the archive could not
-- be found. Runs with the caller's rights, so row level security still decides
-- what can be read.
create or replace function public.gcj_search_articles(
  search_text text,
  page_size integer default 24,
  page_offset integer default 0
)
returns table (article jsonb, total bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  with asked as (
    select pg_catalog.websearch_to_tsquery('pg_catalog.english', left(search_text, 200)) as q
  ),
  matched as (
    select a.id, a.published_at,
      pg_catalog.ts_rank_cd(v.words, asked.q) as rank
    from public.gcj_articles a
    cross join asked
    cross join lateral (
      select pg_catalog.setweight(pg_catalog.to_tsvector('pg_catalog.english', a.title || ' ' || a.section), 'A')
        || pg_catalog.setweight(pg_catalog.to_tsvector('pg_catalog.english', coalesce(a.dek, '')), 'B')
        || pg_catalog.setweight(pg_catalog.to_tsvector('pg_catalog.english', a.body_json), 'D') as words
    ) v
    where a.status = 'published' and v.words operator(pg_catalog.@@) asked.q
  ),
  page as (
    select m.id, m.rank, m.published_at, count(*) over () as total
    from matched m
    order by m.rank desc, m.published_at desc, m.id
    limit greatest(1, least(page_size, 50)) offset greatest(0, page_offset)
  )
  select pg_catalog.to_jsonb(a), page.total
  from page join public.gcj_articles a on a.id = page.id
  order by page.rank desc, page.published_at desc, page.id;
$$;
revoke all on function public.gcj_search_articles(text, integer, integer) from public, authenticated;
grant execute on function public.gcj_search_articles(text, integer, integer) to anon, service_role;
