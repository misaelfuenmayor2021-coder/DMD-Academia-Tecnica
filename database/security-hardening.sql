-- Applied after Security Advisor flagged the existing internal function.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
