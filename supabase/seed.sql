-- Run AFTER signing up your first admin user via the app.
-- Uses (select id from profiles limit 1) to auto-resolve the admin's UUID.

do $$
declare
  _owner uuid := (select id from profiles limit 1);
begin
  insert into properties (owner_id, name, location, type, rate, occupancy, revenue_mtd, status) values
    (_owner, 'Seabreeze Cottage',    'Outer Banks, NC · 2BR · Sleeps 5', 'beach',   284, 92, 24850, 'active'),
    (_owner, 'Harborlight Loft',     'Brooklyn, NY · 1BR · Sleeps 3',    'city',    219, 81, 18640, 'active'),
    (_owner, 'Pine Ridge Cabin',     'Big Bear, CA · 3BR · Sleeps 7',    'mountain',312, 64, 19200, 'needs-review'),
    (_owner, 'Villa Serena',         'Malibu, CA · 5BR · Sleeps 10',     'luxury',  845, 58, 41280, 'active'),
    (_owner, 'Dune Point Bungalow',  'Tulum, MX · 2BR · Sleeps 4',       'beach',   178, 88, 15970, 'underpriced');
end;
$$;
