-- Tokens of connected apps (MCP) carry a client_id. They can read and write your rows, but never delete them.
create policy "connected apps cannot delete" on public.custom_problems as restrictive for delete to authenticated
  using ((select auth.jwt() ->> 'client_id') is null);
create policy "connected apps cannot delete" on public.attempts as restrictive for delete to authenticated
  using ((select auth.jwt() ->> 'client_id') is null);
create policy "connected apps cannot delete" on public.activities as restrictive for delete to authenticated
  using ((select auth.jwt() ->> 'client_id') is null);
create policy "connected apps cannot delete" on public.notes as restrictive for delete to authenticated
  using ((select auth.jwt() ->> 'client_id') is null);
