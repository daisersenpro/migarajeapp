import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const categoryColors = {
  'Electrónica & Tecnología': '#3b82f6',
  'Ropa & Accesorios': '#ec4899',
  'Muebles & Hogar': '#8b5cf6',
  'Deportes & Outdoor': '#10b981',
  'Libros & Media': '#f59e0b',
  'Herramientas & Equipos': '#ef4444',
  'Otros': '#6b7280'
};

export const categoryIcons = {
  'Electrónica & Tecnología': 'bi-laptop',
  'Ropa & Accesorios': 'bi-bag',
  'Muebles & Hogar': 'bi-house',
  'Deportes & Outdoor': 'bi-bicycle',
  'Libros & Media': 'bi-book',
  'Herramientas & Equipos': 'bi-tools',
  'Otros': 'bi-box'
};
