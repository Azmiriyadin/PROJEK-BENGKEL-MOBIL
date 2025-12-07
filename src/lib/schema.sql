-- ### SQL Schema for AutoAssist Pro ###

-- Pastikan Anda menjalankan ini di SQL Editor Supabase.

-- 1. Tabel untuk Pelanggan (Customers)
-- Tabel ini menyimpan informasi dasar tentang setiap pelanggan.
CREATE TABLE IF NOT EXISTS customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE customers IS 'Menyimpan data profil setiap pelanggan.';

-- 2. Tabel untuk Kendaraan (Vehicles)
-- Setiap kendaraan terhubung dengan seorang pelanggan.
CREATE TABLE IF NOT EXISTS vehicles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    make TEXT NOT NULL,
    model TEXT NOT NULL,
    year INT NOT NULL,
    vin TEXT,
    license_plate TEXT NOT NULL,
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE vehicles IS 'Menyimpan detail kendaraan yang dimiliki oleh pelanggan.';

-- 3. Tabel untuk Janji Servis (Appointments)
-- Mencatat semua jadwal servis yang terhubung dengan pelanggan dan kendaraan.
CREATE TABLE IF NOT EXISTS appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
    service_type TEXT NOT NULL,
    scheduled_at TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL DEFAULT 'Scheduled', -- (e.g., 'Scheduled', 'In Progress', 'Completed', 'Cancelled')
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE appointments IS 'Mencatat semua jadwal servis atau booking.';

-- 4. Tabel untuk Inventaris (Inventory)
-- Mengelola stok suku cadang dan perlengkapan bengkel.
CREATE TABLE IF NOT EXISTS inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    sku TEXT UNIQUE,
    quantity INT NOT NULL DEFAULT 0,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    supplier TEXT,
    low_stock_threshold INT NOT NULL DEFAULT 5,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE inventory IS 'Mengelola stok suku cadang dan perlengkapan.';

-- Mengaktifkan Row Level Security (RLS) untuk keamanan.
-- Ini adalah praktik terbaik di Supabase.
-- Secara default, tidak ada yang bisa mengakses data kecuali ada kebijakan (policy) yang mengizinkannya.
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;

-- Membuat Kebijakan (Policies) Keamanan Dasar
-- Mengizinkan pengguna yang sudah login (authenticated) untuk melakukan semua operasi (CRUD).
-- Anda harus menyesuaikan ini untuk aturan yang lebih ketat di produksi.
CREATE POLICY "Allow all for authenticated users" ON customers
    FOR ALL
    USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow all for authenticated users" ON vehicles
    FOR ALL
    USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow all for authenticated users" ON appointments
    FOR ALL
    USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow all for authenticated users" ON inventory
    FOR ALL
    USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

-- Selesai. Setelah menjalankan skrip ini, database Anda siap digunakan.
