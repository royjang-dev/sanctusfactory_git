-- View counts of the news and activity posts. Run once in a new Supabase project.
create table public.post_views (
    board text not null check (board in ('news', 'activity')),
    id integer not null check (id between 1 and 99999),
    views integer not null default 0 check (views >= 0),
    primary key (board, id)
);

-- Visitors can read the counts but not write to the table.
alter table public.post_views enable row level security;
revoke all on public.post_views from anon, authenticated;
grant select on public.post_views to anon;
create policy "Everyone can read the counts" on public.post_views for select to anon using (true);

-- The only way to change a count from the website: one more view. Returns the new count.
create function public.add_post_view(post_board text, post_id integer) returns integer
language sql security definer set search_path = '' as $$
    insert into public.post_views as v (board, id, views) values (post_board, post_id, 1)
    on conflict (board, id) do update set views = v.views + 1
    returning views;
$$;
revoke all on function public.add_post_view(text, integer) from public, anon, authenticated;
grant execute on function public.add_post_view(text, integer) to anon;
