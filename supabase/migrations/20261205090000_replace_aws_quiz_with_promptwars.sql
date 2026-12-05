-- Replace AWS Cloud Quest in the active arcade catalog while preserving its historical scores.
-- PromptWars receives a distinct game ID so old AWS scores never appear on its leaderboard.
insert into public.games (id, title, description, thumbnail_url, is_active)
select
  'a3f7c9e2-6b41-4d85-9a20-7c1f5e8b2d64'::uuid,
  'GXC × PromptWars',
  'A 20-question challenge covering AI vibe coding, cyber security, Git and GitHub, and hackathon skills.',
  aws_game.thumbnail_url,
  true
from public.games as aws_game
where aws_game.id = '796aac6a-6cd4-48c6-af90-518bab836a84'::uuid
on conflict (id) do update
set title = excluded.title,
    description = excluded.description,
    is_active = true;

update public.games
set is_active = false
where id = '796aac6a-6cd4-48c6-af90-518bab836a84'::uuid;

-- Expose only the fields needed for the public PromptWars leaderboard.
-- Keep the scores table itself protected by its existing RLS policies.
create or replace function public.get_public_promptwars_leaderboard()
returns table (
  user_id uuid,
  score bigint,
  played_at timestamptz,
  username text
)
language sql
stable
security definer
set search_path = ''
as $$
  with ranked_scores as (
    select
      s.user_id,
      s.score::bigint as score,
      s.played_at,
      row_number() over (
        partition by s.user_id
        order by s.score desc, s.played_at asc
      ) as row_num
    from public.scores as s
    where s.game_id = 'a3f7c9e2-6b41-4d85-9a20-7c1f5e8b2d64'::uuid
  )
  select
    rs.user_id,
    rs.score,
    rs.played_at,
    coalesce(p.username, 'Anonymous Player')::text as username
  from ranked_scores as rs
  left join public.profiles as p on p.id = rs.user_id
  where rs.row_num = 1
  order by rs.score desc, rs.played_at asc
  limit 100;
$$;

revoke all on function public.get_public_promptwars_leaderboard() from public;
grant execute on function public.get_public_promptwars_leaderboard() to anon, authenticated;
