-- Backend-only privileges. RLS remains enabled on every table.
-- The service_role key is used only by the server-side Express application.

grant usage on schema public to service_role;

-- Catalog synchronization and runtime catalog reads.
grant select, insert, update, delete on table
  public.departments,
  public.support_categories,
  public.support_category_departments
to service_role;

-- Referral creation is performed through the restricted transaction function.
-- These read privileges support validation and tracking responses.
grant select on table
  public.referrals,
  public.referral_categories,
  public.referral_departments
to service_role;

-- Protected administrative status updates use the server-side admin secret.
grant update on table public.referrals to service_role;

-- Keep the transaction function callable only by the backend role.
grant execute on function public.create_referral_transaction(text, text, boolean, text[], jsonb)
to service_role;
