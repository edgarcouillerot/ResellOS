-- ResellOS — Phase 2 : Product Radar, historique des recherches, Listing Studio, Photo Studio.
-- Toute donnée de recherche porte sa source et son statut (consulté / estimé / non vérifié).

-- ─────────────────────────────────────────────────────────────
-- Historique des recherches (agent, manuel ou planifié)
-- ─────────────────────────────────────────────────────────────
create table public.research_runs (
  id uuid primary key default gen_random_uuid(),
  -- Référence stable du lot importé : rend l'import idempotent
  ref text not null unique check (char_length(ref) between 1 and 80),
  title text not null check (char_length(title) between 1 and 200),
  trigger text not null check (trigger in ('agent', 'manuel', 'planifie')),
  status text not null default 'termine' check (status in ('en_cours', 'termine', 'partiel', 'echec')),
  started_at timestamptz not null,
  finished_at timestamptz,
  scope text check (char_length(scope) <= 2000),
  summary text check (char_length(summary) <= 10000),
  -- [{ url, label, result: 'lu' | 'bloque' | 'partiel', note }]
  sources_checked jsonb not null default '[]'::jsonb check (jsonb_typeof(sources_checked) = 'array'),
  limitations text[] not null default '{}',
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index research_runs_started_idx on public.research_runs (started_at desc);

-- ─────────────────────────────────────────────────────────────
-- Product Radar : opportunités étudiées
-- ─────────────────────────────────────────────────────────────
create table public.radar_items (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique check (char_length(ref) between 1 and 120),
  run_id uuid references public.research_runs (id) on delete set null,
  name text not null check (char_length(name) between 1 and 200),
  category text check (char_length(category) <= 80),
  -- Avis de l'agent / décision de l'équipe
  verdict text not null default 'a_tester' check (verdict in ('recommande', 'a_tester', 'deconseille')),
  decision text not null default 'a_etudier' check (decision in ('a_etudier', 'retenu', 'ecarte')),
  supplier_id uuid references public.suppliers (id) on delete set null,
  supplier_name text check (char_length(supplier_name) <= 200),
  supplier_url text check (supplier_url is null or supplier_url ~* '^https?://'),
  reference_image_url text check (reference_image_url is null or reference_image_url ~* '^https?://'),
  reference_image_note text check (char_length(reference_image_note) <= 500),
  unit_price_min_cents integer check (unit_price_min_cents >= 0),
  unit_price_max_cents integer check (unit_price_max_cents >= 0),
  price_status text not null default 'estime' check (price_status in ('consulte', 'estime')),
  price_observed_at timestamptz,
  moq integer check (moq >= 1),
  test_quantity integer not null default 1 check (test_quantity >= 1),
  inbound_shipping_cents integer not null default 0 check (inbound_shipping_cents >= 0),
  shipping_status text not null default 'estime' check (shipping_status in ('consulte', 'estime', 'inconnu')),
  customs_duty_cents integer not null default 0 check (customs_duty_cents >= 0),
  description text check (char_length(description) <= 10000),
  -- [{ label, value, status: 'confirme' | 'non_verifie' }]
  characteristics jsonb not null default '[]'::jsonb check (jsonb_typeof(characteristics) = 'array'),
  availability text check (char_length(availability) <= 500),
  -- [{ label, url, price_cents, condition, observed_at }]
  competition jsonb not null default '[]'::jsonb check (jsonb_typeof(competition) = 'array'),
  -- { potential, demand, positioning, seasonality, score (1-5) }
  analysis jsonb not null default '{}'::jsonb check (jsonb_typeof(analysis) = 'object'),
  risks text[] not null default '{}',
  -- [{ label, url, kind, observed_at, status }]
  sources jsonb not null default '[]'::jsonb check (jsonb_typeof(sources) = 'array'),
  -- { recommended_tier, rationale, manual_price_cents }
  pricing jsonb not null default '{}'::jsonb check (jsonb_typeof(pricing) = 'object'),
  -- { title, description, features[], keywords[], dimensions, included[] }
  listing jsonb not null default '{}'::jsonb check (jsonb_typeof(listing) = 'object'),
  product_id uuid references public.products (id) on delete set null,
  notes text check (char_length(notes) <= 5000),
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (unit_price_max_cents is null or unit_price_min_cents is null or unit_price_max_cents >= unit_price_min_cents)
);
create index radar_items_run_idx on public.radar_items (run_id);
create index radar_items_decision_idx on public.radar_items (decision, updated_at desc);

-- ─────────────────────────────────────────────────────────────
-- Photo Studio : références et compositions (fichiers dans le bucket « studio »)
-- ─────────────────────────────────────────────────────────────
create table public.studio_assets (
  id uuid primary key default gen_random_uuid(),
  radar_item_id uuid references public.radar_items (id) on delete cascade,
  product_id uuid references public.products (id) on delete cascade,
  kind text not null check (kind in ('reference', 'composition')),
  slot text check (char_length(slot) <= 40),
  format text check (format in ('1:1', '4:5', '9:16')),
  storage_path text not null check (char_length(storage_path) between 1 and 300),
  width integer check (width > 0),
  height integer check (height > 0),
  note text check (char_length(note) <= 500),
  kept boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  check (radar_item_id is not null or product_id is not null)
);
create index studio_assets_radar_idx on public.studio_assets (radar_item_id, created_at desc);
create index studio_assets_product_idx on public.studio_assets (product_id, created_at desc);

create trigger radar_items_touch before update on public.radar_items
  for each row execute function public.touch_updated_at();

-- Journal, RLS, auteur forcé : mêmes règles que les autres données métier
do $$
declare
  t text;
begin
  foreach t in array array['research_runs', 'radar_items', 'studio_assets']
  loop
    execute format(
      'create trigger %I after insert or update or delete on public.%I
         for each row execute function public.write_audit()', t || '_audit', t);
    execute format('create trigger %I before insert or update on public.%I
         for each row execute function public.force_created_by()', t || '_created_by', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using (public.is_member())',
      t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.is_member())',
      t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using (public.is_member()) with check (public.is_member())',
      t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using (public.is_admin() or (public.is_member() and created_by = auth.uid()))',
      t || '_delete', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end;
$$;

-- Temps réel
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table
      public.research_runs, public.radar_items, public.studio_assets;
  end if;
end;
$$;

-- Stockage des images du studio : bucket privé, accessible aux seuls associés actifs
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage')
     and exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
                 where n.nspname = 'storage' and c.relname = 'buckets') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('studio', 'studio', false, 10485760, array['image/png', 'image/jpeg', 'image/webp'])
    on conflict (id) do nothing;

    execute $p$create policy studio_read on storage.objects for select to authenticated
      using (bucket_id = 'studio' and public.is_member())$p$;
    execute $p$create policy studio_insert on storage.objects for insert to authenticated
      with check (bucket_id = 'studio' and public.is_member())$p$;
    execute $p$create policy studio_update on storage.objects for update to authenticated
      using (bucket_id = 'studio' and public.is_member())$p$;
    execute $p$create policy studio_delete on storage.objects for delete to authenticated
      using (bucket_id = 'studio' and public.is_member())$p$;
  end if;
end;
$$;
