-- Create Customers Table
create table if not exists customers (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text not null unique,
  phone text,
  address text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Vehicles Table
create table if not exists vehicles (
  id uuid default gen_random_uuid() primary key,
  make text not null,
  model text not null,
  year int not null,
  vin text,
  license_plate text not null,
  customer_id uuid references customers(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Inventory Table
create table if not exists inventory (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  sku text unique,
  quantity int default 0 not null,
  price real default 0.0 not null,
  supplier text,
  low_stock_threshold int default 10 not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Appointments Table
create table if not exists appointments (
  id uuid default gen_random_uuid() primary key,
  customer_id uuid references customers(id) on delete cascade,
  vehicle_id uuid references vehicles(id) on delete cascade,
  service_type text not null,
  scheduled_at timestamp with time zone not null,
  status text not null default 'Scheduled', -- Scheduled, In Progress, Completed, Cancelled
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Invoices Table
create table if not exists invoices (
  id uuid default gen_random_uuid() primary key,
  service_id uuid references appointments(id),
  customer_id uuid references customers(id),
  amount real not null,
  issued_at timestamp with time zone not null,
  paid_at timestamp with time zone,
  status text not null default 'Draft', -- Draft, Sent, Paid, Overdue
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies
-- Enable RLS for all tables
alter table customers enable row level security;
alter table vehicles enable row level security;
alter table inventory enable row level security;
alter table appointments enable row level security;
alter table invoices enable row level security;

-- Policies for authenticated users
-- Allow authenticated users to perform all actions on their own data.
-- This is a broad policy for a starter kit. In production, you'd want more granular control.
create policy "Allow all for authenticated users" on customers for all
  to authenticated
  using (true);

create policy "Allow all for authenticated users" on vehicles for all
  to authenticated
  using (true);

create policy "Allow all for authenticated users" on inventory for all
  to authenticated
  using (true);

create policy "Allow all for authenticated users" on appointments for all
  to authenticated
  using (true);

create policy "Allow all for authenticated users" on invoices for all
  to authenticated
  using (true);
