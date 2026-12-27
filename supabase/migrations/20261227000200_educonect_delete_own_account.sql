-- Allow an authenticated user to delete only their own auth account.
-- Related application records are removed by their existing FK ON DELETE rules.
create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  account_id uuid := auth.uid();
begin
  if account_id is null then
    raise exception 'Authentication required';
  end if;

  -- Remove também os arquivos enviados pelo usuário (avatar, feed e marketplace).
  delete from storage.objects
  where owner_id = account_id::text;

  delete from auth.users
  where id = account_id;

  if not found then
    raise exception 'Account not found';
  end if;
end;
$$;

revoke all on function public.delete_own_account() from public;
revoke all on function public.delete_own_account() from anon;
grant execute on function public.delete_own_account() to authenticated;
