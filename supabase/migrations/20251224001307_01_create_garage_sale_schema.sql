/*
  # Mi Garaje - Plataforma de Venta de Garage

  1. New Tables
    - `categories` - Categorías de productos (Electrónica, Ropa, Muebles, etc.)
    - `products` - Productos en venta
    - `product_images` - Imágenes de productos
    - `admin_users` - Usuarios administradores

  2. Security
    - RLS habilitado en todas las tablas
    - Solo admin puede crear/editar productos
    - Productos públicos visibles para todos
*/

-- Crear tabla de categorías
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  icon text,
  created_at timestamptz DEFAULT now()
);

-- Crear tabla de productos
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  price numeric NOT NULL,
  condition text DEFAULT 'usado' CHECK (condition IN ('nuevo', 'usado')),
  location text,
  available boolean DEFAULT true,
  admin_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Crear tabla de imágenes
CREATE TABLE IF NOT EXISTS product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  is_primary boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Crear tabla de usuarios admin
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  phone text,
  created_at timestamptz DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Políticas para categorías (públicas)
CREATE POLICY "Categorías públicas"
  ON categories FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Solo admin crea categorías"
  ON categories FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM admin_users WHERE admin_users.id = auth.uid())
  );

-- Políticas para productos (ver públicos, crear/editar admin)
CREATE POLICY "Ver productos públicos"
  ON products FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admin crea productos"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM admin_users WHERE admin_users.id = auth.uid())
    AND admin_id = auth.uid()
  );

CREATE POLICY "Admin edita sus productos"
  ON products FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM admin_users WHERE admin_users.id = auth.uid())
    AND admin_id = auth.uid()
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM admin_users WHERE admin_users.id = auth.uid())
    AND admin_id = auth.uid()
  );

CREATE POLICY "Admin elimina sus productos"
  ON products FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM admin_users WHERE admin_users.id = auth.uid())
    AND admin_id = auth.uid()
  );

-- Políticas para imágenes
CREATE POLICY "Ver imágenes públicas"
  ON product_images FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admin carga imágenes"
  ON product_images FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM admin_users WHERE admin_users.id = auth.uid())
  );

-- Políticas para admin_users
CREATE POLICY "Admin ver datos admin"
  ON admin_users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Crear índices para mejor performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_admin ON products(admin_id);
CREATE INDEX IF NOT EXISTS idx_products_available ON products(available);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON product_images(product_id);
