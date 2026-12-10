# Supabase bootstrap

After applying `migrations/001_initial_schema.sql`, create your first Auth user in the Supabase dashboard.

Then run this statement once, replacing the UUID with that user's `auth.users.id`:

```sql
insert into public.profiles (id, full_name, role)
values ('REPLACE-WITH-AUTH-USER-UUID', 'Healthy Nation Admin', 'admin')
on conflict (id) do update set role = 'admin';
```

Do not expose the service role key in Vite or the browser. The anon key is intended for browser use alongside RLS.

The first release must not accept wallet deductions until the transactional RPCs have been implemented, reviewed and tested. The starter POS is intentionally read-only.
