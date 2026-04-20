alter table profiles
add column if not exists email text;

create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
declare
  _role text;
begin
  select case when count(*) = 0 then 'admin' else 'viewer' end
  into _role
  from profiles;

  insert into profiles (id, full_name, role, email)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    _role,
    new.email
  );
  return new;
end;
$$;
