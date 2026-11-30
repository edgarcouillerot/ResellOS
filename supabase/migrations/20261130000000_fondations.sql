-- ResellOS — phase 1 : fondations
-- Espace de travail unique partagé par deux associés.
-- Tous les montants en centimes (integer), tous les taux en points de base (1 % = 100).

-- ─────────────────────────────────────────────────────────────
-- Types
-- ─────────────────────────────────────────────────────────────
create type public.member_role as enum ('admin', 'associe');
create type public.vat_regime as enum ('franchise', 'assujetti');
create type public.product_status as enum (
  'idee', 'a_tester', 'commande', 'en_stock', 'en_vente', 'vendu', 'archive'
);
create type public.expense_category as enum (
  'achat_marchandise', 'echantillon', 'port', 'douane', 'emballage',
  'frais_plateforme', 'materiel', 'logiciel', 'autre'
);
create type public.data_origin as enum ('api', 'manuel', 'import');
create type public.supplier_integration as enum ('aucune', 'api', 'csv');

-- ─────────────────────────────────────────────────────────────
-- Membres
-- ─────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  role public.member_role not null default 'associe',
  -- Part des bénéfices revenant à l'associé
  share_bp integer not null default 5000 check (share_bp between 0 and 10000),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Fonctions d'autorisation. SECURITY DEFINER pour lire profiles sans récursion RLS.
create or replace function public.is_member()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and active);
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and active and role = 'admin');
$$;

-- Création automatique du profil. Le premier compte est administrateur.
-- Au-delà de deux membres actifs, un nouveau compte est créé inactif (aucun accès).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  member_count integer;
begin
  select count(*) into member_count from public.profiles where active;
  insert into public.profiles (id, display_name, role, active)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), split_part(new.email, '@', 1)),
    case when member_count = 0 then 'admin'::public.member_role else 'associe'::public.member_role end,
    member_count < 2
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Un associé peut changer son nom, pas son rôle, sa part ni son statut.
create or replace function public.guard_profile_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() and (
    new.role is distinct from old.role
    or new.share_bp is distinct from old.share_bp
    or new.active is distinct from old.active
  ) then
    raise exception 'Seul un administrateur peut modifier les rôles, les parts et les accès'
      using errcode = '42501';
  end if;
  if new.id is distinct from old.id then
    raise exception 'Identifiant non modifiable' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_guard
  before update on public.profiles
  for each row execute function public.guard_profile_update();

-- ─────────────────────────────────────────────────────────────
-- Réglages (une seule ligne)
-- ─────────────────────────────────────────────────────────────
create table public.workspace_settings (
  id smallint primary key default 1 check (id = 1),
  vat_regime public.vat_regime not null default 'franchise',
  vat_rate_bp integer not null default 2000 check (vat_rate_bp between 0 and 10000),
  -- Taux URSSAF micro-entreprise, vente de marchandises : à vérifier chaque année
  social_rate_bp integer not null default 1230 check (social_rate_bp between 0 and 10000),
  default_customs_duty_cents integer not null default 300 check (default_customs_duty_cents >= 0),
  default_packaging_cents integer not null default 50 check (default_packaging_cents >= 0),
  default_return_rate_bp integer not null default 500 check (default_return_rate_bp between 0 and 10000),
  default_return_cost_cents integer not null default 600 check (default_return_cost_cents >= 0),
  target_margin_competitif_bp integer not null default 1500,
  target_margin_standard_bp integer not null default 3000,
  target_margin_superieur_bp integer not null default 4500,
  commercial_budget_cents integer not null default 10000 check (commercial_budget_cents >= 0),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null default auth.uid(),
  check (target_margin_competitif_bp <= target_margin_standard_bp
     and target_margin_standard_bp <= target_margin_superieur_bp)
);
insert into public.workspace_settings (id) values (1);

-- ─────────────────────────────────────────────────────────────
-- Canaux de vente
-- ─────────────────────────────────────────────────────────────
create table public.channels (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 1 and 60),
  fee_bp integer not null default 0 check (fee_bp between 0 and 10000),
  fee_fixed_cents integer not null default 0 check (fee_fixed_cents >= 0),
  buyer_pays_shipping boolean not null default true,
  -- Vinted exige des photos prises par le vendeur : aucune image composée n'y est exportable
  authentic_photos_required boolean not null default true,
  -- Faux tant qu'un associé n'a pas vérifié les frais sur la source officielle
  fees_verified boolean not null default false,
  notes text check (char_length(notes) <= 2000),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
insert into public.channels (name, notes) values
  ('Vinted Pro', 'Frais non publiés dans le guide Pro : à renseigner après inscription.');

-- ─────────────────────────────────────────────────────────────
-- Fournisseurs
-- ─────────────────────────────────────────────────────────────
create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  website text check (website is null or website ~* '^https?://'),
  country text check (char_length(country) <= 60),
  delivery_days_min integer check (delivery_days_min >= 0),
  delivery_days_max integer check (delivery_days_max >= 0),
  min_order_qty integer check (min_order_qty >= 1),
  ships_to_customer boolean not null default false,
  return_policy text check (char_length(return_policy) <= 2000),
  integration public.supplier_integration not null default 'aucune',
  reliability smallint check (reliability between 1 and 5),
  notes text check (char_length(notes) <= 5000),
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (delivery_days_max is null or delivery_days_min is null or delivery_days_max >= delivery_days_min)
);

-- ─────────────────────────────────────────────────────────────
-- Produits
-- ─────────────────────────────────────────────────────────────
create table public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  description text check (char_length(description) <= 10000),
  category text check (char_length(category) <= 80),
  status public.product_status not null default 'idee',
  brand text check (char_length(brand) <= 80),
  dimensions text check (char_length(dimensions) <= 200),
  weight_g integer check (weight_g >= 0),
  included_accessories text[] not null default '{}',
  -- Caractéristiques vérifiées sur l'exemplaire réel : seules utilisables dans une annonce
  verified_features text[] not null default '{}',
  -- Prix d'annonces comparables relevés manuellement (centimes)
  market_prices_cents integer[] not null default '{}'
    check (0 < all (market_prices_cents) or cardinality(market_prices_cents) = 0),
  market_prices_note text check (char_length(market_prices_note) <= 1000),
  target_channel_id uuid references public.channels (id) on delete set null,
  target_price_cents integer check (target_price_cents >= 0),
  notes text check (char_length(notes) <= 5000),
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search tsvector generated always as (
    setweight(to_tsvector('french', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('french', coalesce(brand, '') || ' ' || coalesce(category, '')), 'B') ||
    setweight(to_tsvector('french', coalesce(description, '')), 'C')
  ) stored
);
create index products_search_idx on public.products using gin (search);
create index products_status_idx on public.products (status, updated_at desc);

-- Offre d'un fournisseur pour un produit, à une date. Jamais écrasée par une donnée inventée.
create table public.supplier_offers (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  supplier_id uuid references public.suppliers (id) on delete set null,
  url text check (url is null or url ~* '^https?://'),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  quantity integer not null default 1 check (quantity >= 1),
  inbound_shipping_cents integer not null default 0 check (inbound_shipping_cents >= 0),
  customs_duty_cents integer not null default 0 check (customs_duty_cents >= 0),
  other_costs_cents integer not null default 0 check (other_costs_cents >= 0),
  origin public.data_origin not null default 'manuel',
  observed_at timestamptz not null default now(),
  is_selected boolean not null default false,
  notes text check (char_length(notes) <= 2000),
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index supplier_offers_product_idx on public.supplier_offers (product_id);
-- Une seule offre retenue par produit
create unique index supplier_offers_one_selected
  on public.supplier_offers (product_id) where is_selected;

-- ─────────────────────────────────────────────────────────────
-- Dépenses
-- ─────────────────────────────────────────────────────────────
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  spent_on date not null default current_date,
  amount_cents integer not null check (amount_cents > 0),
  category public.expense_category not null,
  description text not null check (char_length(description) between 1 and 300),
  paid_by uuid not null references public.profiles (id) on delete restrict,
  product_id uuid references public.products (id) on delete set null,
  supplier_id uuid references public.suppliers (id) on delete set null,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index expenses_date_idx on public.expenses (spent_on desc);

-- ─────────────────────────────────────────────────────────────
-- Horodatage automatique
-- ─────────────────────────────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger suppliers_touch before update on public.suppliers
  for each row execute function public.touch_updated_at();
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();
create trigger settings_touch before update on public.workspace_settings
  for each row execute function public.touch_updated_at();

-- ─────────────────────────────────────────────────────────────
-- Journal d'audit (écrit uniquement par trigger, jamais modifiable)
-- ─────────────────────────────────────────────────────────────
create table public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid references public.profiles (id) on delete set null,
  table_name text not null,
  row_id text,
  action text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
  before jsonb,
  after jsonb
);
create index audit_log_at_idx on public.audit_log (at desc);

create or replace function public.write_audit()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  rec jsonb;
begin
  rec := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  insert into public.audit_log (actor, table_name, row_id, action, before, after)
  values (
    auth.uid(),
    tg_table_name,
    rec ->> 'id',
    tg_op,
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) - 'search' end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) - 'search' end
  );
  return null;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array['profiles', 'workspace_settings', 'channels', 'suppliers',
                           'products', 'supplier_offers', 'expenses']
  loop
    execute format(
      'create trigger %I after insert or update or delete on public.%I
         for each row execute function public.write_audit()', t || '_audit', t);
  end loop;
end;
$$;

-- ─────────────────────────────────────────────────────────────
-- Sécurité au niveau des lignes
-- ─────────────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.workspace_settings enable row level security;
alter table public.channels enable row level security;
alter table public.suppliers enable row level security;
alter table public.products enable row level security;
alter table public.supplier_offers enable row level security;
alter table public.expenses enable row level security;
alter table public.audit_log enable row level security;

-- Profils : lecture par les membres, modification de soi-même ou par l'admin
create policy profiles_select on public.profiles for select to authenticated
  using (public.is_member());
create policy profiles_update on public.profiles for update to authenticated
  using (public.is_member() and (id = auth.uid() or public.is_admin()))
  with check (public.is_member() and (id = auth.uid() or public.is_admin()));

-- Réglages : lecture membres, écriture admin
create policy settings_select on public.workspace_settings for select to authenticated
  using (public.is_member());
create policy settings_update on public.workspace_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Canaux : lecture et modification membres, suppression admin
create policy channels_select on public.channels for select to authenticated using (public.is_member());
create policy channels_insert on public.channels for insert to authenticated with check (public.is_member());
create policy channels_update on public.channels for update to authenticated
  using (public.is_member()) with check (public.is_member());
create policy channels_delete on public.channels for delete to authenticated using (public.is_admin());

-- Données métier : travail commun, suppression par l'auteur ou l'admin
do $$
declare
  t text;
begin
  foreach t in array array['suppliers', 'products', 'supplier_offers', 'expenses']
  loop
    execute format('create policy %I on public.%I for select to authenticated using (public.is_member())',
      t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.is_member())',
      t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using (public.is_member()) with check (public.is_member())',
      t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using (public.is_admin() or (public.is_member() and created_by = auth.uid()))',
      t || '_delete', t);
  end loop;
end;
$$;

-- Une dépense ne peut être attribuée qu'à un membre actif
create or replace function public.guard_expense_payer()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiles where id = new.paid_by and active) then
    raise exception 'Le payeur doit être un associé actif' using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger expenses_guard_payer before insert or update on public.expenses
  for each row execute function public.guard_expense_payer();

-- Empêche de falsifier l'auteur d'une ligne
create or replace function public.force_created_by()
returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    new.created_by := auth.uid();
  else
    new.created_by := old.created_by;
  end if;
  return new;
end;
$$;
create trigger suppliers_created_by before insert or update on public.suppliers
  for each row execute function public.force_created_by();
create trigger products_created_by before insert or update on public.products
  for each row execute function public.force_created_by();
create trigger supplier_offers_created_by before insert or update on public.supplier_offers
  for each row execute function public.force_created_by();
create trigger expenses_created_by before insert or update on public.expenses
  for each row execute function public.force_created_by();

-- Journal : lecture seule pour les membres
create policy audit_select on public.audit_log for select to authenticated using (public.is_member());

-- ─────────────────────────────────────────────────────────────
-- Droits : rien pour anon, CRUD pour authenticated (filtré par RLS)
-- ─────────────────────────────────────────────────────────────
revoke all on all tables in schema public from anon;
revoke all on all functions in schema public from anon;
grant select, insert, update, delete on
  public.channels, public.suppliers, public.products, public.supplier_offers, public.expenses
  to authenticated;
grant select, update on public.profiles, public.workspace_settings to authenticated;
grant select on public.audit_log to authenticated;
grant execute on function public.is_member(), public.is_admin() to authenticated;

-- ─────────────────────────────────────────────────────────────
-- Vues financières : une seule définition du calcul, utilisée partout
-- ─────────────────────────────────────────────────────────────
create view public.expense_totals_by_member with (security_invoker = true) as
  select p.id as member_id, p.display_name, p.share_bp,
         coalesce(sum(e.amount_cents), 0)::bigint as total_cents,
         count(e.id)::integer as expense_count
  from public.profiles p
  left join public.expenses e on e.paid_by = p.id
  where p.active
  group by p.id, p.display_name, p.share_bp;
grant select on public.expense_totals_by_member to authenticated;

-- ─────────────────────────────────────────────────────────────
-- Temps réel
-- ─────────────────────────────────────────────────────────────
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table
      public.products, public.supplier_offers, public.suppliers, public.expenses,
      public.channels, public.workspace_settings, public.profiles;
  end if;
end;
$$;
