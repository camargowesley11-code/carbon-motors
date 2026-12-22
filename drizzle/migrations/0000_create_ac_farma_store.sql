create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create or replace function public.grant_first_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(74120001);
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
exception when others then
  return new;
end;
$$;
revoke execute on function public.grant_first_admin() from public, anon, authenticated;
create trigger on_auth_user_created_grant_first_admin
  after insert on auth.users
  for each row execute function public.grant_first_admin();

create or replace function public.list_panel_accounts()
returns table (user_id uuid, email text, is_admin boolean, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'not allowed';
  end if;
  return query
    select u.id, u.email::text,
           exists (select 1 from public.user_roles r where r.user_id = u.id and r.role = 'admin'),
           u.created_at
    from auth.users u
    order by u.created_at;
end;
$$;
revoke execute on function public.list_panel_accounts() from public, anon;
grant execute on function public.list_panel_accounts() to authenticated, service_role;

create or replace function public.set_panel_access(_user_id uuid, _allow boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'not allowed';
  end if;
  if _allow then
    insert into public.user_roles (user_id, role) values (_user_id, 'admin') on conflict do nothing;
  else
    if _user_id = auth.uid() then
      raise exception 'cannot remove own access';
    end if;
    delete from public.user_roles where user_id = _user_id and role = 'admin';
  end if;
end;
$$;
revoke execute on function public.set_panel_access(uuid, boolean) from public, anon;
grant execute on function public.set_panel_access(uuid, boolean) to authenticated, service_role;

create table public.units (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  whatsapp text not null default '',
  hours text not null default '',
  is_open boolean not null default true,
  sort_order integer not null default 0
);
grant select on public.units to anon, authenticated;
grant update on public.units to authenticated;
grant all on public.units to service_role;
alter table public.units enable row level security;
create policy "Anyone can read units" on public.units for select to anon, authenticated using (true);
create policy "Admins update units" on public.units for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  is_active boolean not null default true,
  sort_order integer not null default 0
);
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "Anyone can read categories" on public.categories for select to anon, authenticated using (true);
create policy "Admins insert categories" on public.categories for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update categories" on public.categories for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete categories" on public.categories for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  price_cents integer not null check (price_cents >= 0),
  promo_price_cents integer check (promo_price_cents is null or promo_price_cents >= 0),
  image_url text,
  is_active boolean not null default true,
  in_cylinder boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index products_category_id_idx on public.products (category_id);
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Anyone can read products" on public.products for select to anon, authenticated using (true);
create policy "Admins insert products" on public.products for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update products" on public.products for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete products" on public.products for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins read product images" on storage.objects for select to authenticated
  using (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins upload product images" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update product images" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')))
  with check (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete product images" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));

insert into public.units (name, whatsapp, hours, is_open, sort_order) values
  ('Unidade 1 - Centro', '', 'Seg a Sáb 07h às 22h · Dom 08h às 20h', true, 1),
  ('Unidade 2', '', 'Seg a Sáb 07h às 22h · Dom 08h às 20h', true, 2),
  ('Unidade 3', '', 'Seg a Sáb 07h às 22h · Dom 08h às 20h', true, 3);

insert into public.categories (id, name, sort_order) values
  ('00000000-0000-0000-0000-0000000000a1', 'Vitaminas', 1),
  ('00000000-0000-0000-0000-0000000000a2', 'Mamãe & Bebê', 2),
  ('00000000-0000-0000-0000-0000000000a3', 'Dermocosméticos', 3),
  ('00000000-0000-0000-0000-0000000000a4', 'Higiene', 4);

insert into public.products (name, description, category_id, price_cents, promo_price_cents, image_url, in_cylinder, sort_order) values
  ('Protetor Solar FPS 50 200ml', 'Proteção alta, toque seco', '00000000-0000-0000-0000-0000000000a3', 6990, 4990, '/__l5e/assets-v1/ef4b67aa-d717-46ff-8226-6943d85bd54d/protetor-solar.webp', true, 1),
  ('Vitamina C 1g Efervescente 30 comp.', 'Reforço diário da imunidade', '00000000-0000-0000-0000-0000000000a1', 3490, 2490, '/__l5e/assets-v1/98ec9265-a597-40ef-9146-6f310b4d7540/vitamina-c.webp', true, 2),
  ('Fralda Infantil G 60 unidades', 'Até 12 horas de proteção', '00000000-0000-0000-0000-0000000000a2', 7990, 5990, '/__l5e/assets-v1/fdbf9018-791e-4227-baf7-2a2cc9e9db3c/fralda.webp', true, 3),
  ('Sérum Facial Vitamina C 30ml', 'Uniformiza e ilumina a pele', '00000000-0000-0000-0000-0000000000a3', 11990, 8990, '/__l5e/assets-v1/c9694301-53d8-4a2a-8d91-cc91f0658525/serum.webp', true, 4),
  ('Multivitamínico A-Z 60 cápsulas', 'Vitaminas e minerais de A a Z', '00000000-0000-0000-0000-0000000000a1', 5990, 4490, '/__l5e/assets-v1/dfedea90-0a10-4f25-8aac-006206e784f1/multivitaminico.webp', true, 5),
  ('Hidratante Corporal 400ml', 'Hidratação por 48 horas', '00000000-0000-0000-0000-0000000000a3', 3990, 2990, '/__l5e/assets-v1/010be486-cf86-4eba-94b3-12ecee0d480a/hidratante.webp', true, 6),
  ('Ômega 3 1000mg 120 cápsulas', 'Óleo de peixe concentrado', '00000000-0000-0000-0000-0000000000a1', 7490, null, '/__l5e/assets-v1/cf256b05-c1d0-41b4-a3dc-d18ed656973a/omega3.webp', false, 7),
  ('Lenços Umedecidos 96 unidades', 'Sem álcool, para pele sensível', '00000000-0000-0000-0000-0000000000a2', 1890, 1490, '/__l5e/assets-v1/c242bf12-9f2d-4679-98a0-c6baa21727b1/lencos.webp', false, 8),
  ('Pomada para Assaduras 90g', 'Protege e previne assaduras', '00000000-0000-0000-0000-0000000000a2', 3290, null, '/__l5e/assets-v1/c5508e2c-da38-4244-a880-7ed0c5c4d9c5/pomada.webp', false, 9),
  ('Creme Dental Leve 3 Pague 2', 'Proteção anticáries', '00000000-0000-0000-0000-0000000000a4', 1990, 1590, '/__l5e/assets-v1/459aa426-b504-4f30-abee-6af48cea5fb6/creme-dental.webp', false, 10),
  ('Sabonete Líquido 250ml', 'Limpeza suave para as mãos', '00000000-0000-0000-0000-0000000000a4', 1690, null, '/__l5e/assets-v1/1c12e7c7-88d0-4c72-b055-1b5e7eab61f3/sabonete.webp', false, 11),
  ('Shampoo Anticaspa 400ml', 'Controle da caspa desde a 1ª lavagem', '00000000-0000-0000-0000-0000000000a4', 2990, 2390, '/__l5e/assets-v1/fac57c4f-4e77-464a-a717-e8ad790f684e/shampoo.webp', false, 12);