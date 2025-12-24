# Mi Garaje Venta 🏪

Plataforma moderna para vender productos de tu garage localmente. Gestiona tu inventario, sube fotos y conecta con compradores por WhatsApp.

## Características ✨

- **Catálogo de Productos** - Muestra todos tus artículos en venta
- **Filtros Avanzados** - Busca por categoría, condición, precio y más
- **Panel de Admin** - Crea, edita y elimina productos fácilmente
- **Carga de Imágenes** - Sube múltiples imágenes por producto
- **Integración WhatsApp** - Los clientes contactan directamente por WhatsApp
- **Diseño Responsivo** - Funciona perfecto en móvil, tablet y desktop
- **Gestión de Categorías** - Organiza productos en categorías personalizadas
- **Precios en CLP** - Soporte nativo para pesos chilenos

## Arquitectura 🏗️

La aplicación está construida con:

- **Frontend**: Vite + Vanilla JavaScript + Bootstrap 5
- **Backend**: Supabase (PostgreSQL)
- **Autenticación**: Email/Password con Supabase Auth
- **Storage**: Supabase Storage para imágenes

## Instalación 🚀

### Requisitos Previos

- Node.js 16+
- npm o yarn
- Cuenta de Supabase (gratis)

### Pasos

1. **Clonar el proyecto**

```bash
git clone <tu-repo>
cd mi-garaje-venta
```

2. **Instalar dependencias**

```bash
npm install
```

3. **Configurar Supabase**

El archivo `.env` ya contiene las credenciales de Supabase necesarias.

Debes habilitar un bucket para imágenes en Supabase:

- Ve a Supabase Dashboard → Storage
- Crea un nuevo bucket llamado `product-images`
- Configura las políticas RLS (public read, authenticated write)

4. **Crear usuario admin**

En Supabase:

- Ve a Authentication → Users
- Crea un nuevo usuario con email y contraseña
- En la tabla `admin_users`, añade un registro con el ID del usuario

SQL para crear el admin (en Supabase SQL Editor):

```sql
INSERT INTO admin_users (id, email)
VALUES ((SELECT id FROM auth.users WHERE email = 'tu-email@ejemplo.com'), 'tu-email@ejemplo.com');
```

5. **Iniciar el servidor local**

```bash
npm run dev
```

Se abrirá en `http://localhost:3000`

## Estructura del Proyecto 📁

```
mi-garaje-venta/
├── src/
│   ├── main.js              # Entrada de la app y enrutador
│   ├── supabase.js          # Configuración de Supabase
│   ├── styles.css           # Estilos globales
│   └── pages/
│       ├── home.js          # Página de inicio
│       ├── catalog.js       # Catálogo con filtros
│       ├── auth.js          # Login de admin
│       └── admin.js         # Panel de administración
├── index.html               # HTML principal
├── package.json             # Dependencias
├── vite.config.js           # Configuración de Vite
└── .env                     # Variables de entorno (Supabase)
```

## Uso 📖

### Para Clientes

1. **Página de Inicio** - Ve los productos más recientes
2. **Catálogo** - Busca productos, filtra por categoría/precio
3. **WhatsApp** - Haz clic en "Preguntar" para contactar al vendedor

### Para Admin

1. **Acceso** - Ve a `/admin` y entra con tu email/contraseña
2. **Crear Producto** - Rellena el formulario y sube imágenes
3. **Gestionar** - Ve todos tus productos, edita o elimina
4. **Categorías** - Crea nuevas categorías de productos
5. **Configuración** - Ve datos de tu cuenta

## Base de Datos 🗄️

### Tablas

#### `categories`
```sql
- id (UUID, PK)
- name (text, unique)
- description (text)
- icon (text)
- created_at (timestamp)
```

#### `products`
```sql
- id (UUID, PK)
- title (text)
- description (text)
- category_id (FK → categories)
- price (numeric)
- condition (nuevo/usado)
- location (text)
- available (boolean)
- admin_id (FK → auth.users)
- created_at (timestamp)
- updated_at (timestamp)
```

#### `product_images`
```sql
- id (UUID, PK)
- product_id (FK → products)
- image_url (text)
- is_primary (boolean)
- created_at (timestamp)
```

#### `admin_users`
```sql
- id (UUID, PK, FK → auth.users)
- email (text)
- phone (text)
- created_at (timestamp)
```

## Seguridad 🔒

- **Row Level Security (RLS)** - Cada usuario solo ve/edita sus productos
- **Autenticación JWT** - Tokens seguros para todas las peticiones
- **Validación Backend** - Supabase valida todas las operaciones
- **CORS Configurado** - Protegido contra accesos no autorizados

## Personalización 🎨

### Colores

Edita las variables en `src/styles.css`:

```css
:root {
  --primary: #2563eb;
  --secondary: #7c3aed;
  --success: #10b981;
  /* etc */
}
```

### WhatsApp

El número está en varias lugares. Para cambiar, busca `56949728928` y actualiza a tu número.

### Categorías

Por defecto hay 7 categorías. Puedes agregar más desde el panel de admin o usando SQL:

```sql
INSERT INTO categories (name, description)
VALUES ('Mi Categoría', 'Descripción opcional');
```

## Despliegue 🌐

### Opción 1: Vercel (Recomendado)

1. Sube el código a GitHub
2. Conecta Vercel con tu repo
3. Configura las variables de entorno
4. Deploy automático

### Opción 2: Supabase Functions

Para un hosting más integrado con Supabase, puedes usar Edge Functions.

### Opción 3: Tu Servidor

```bash
npm run build
# Sube la carpeta 'dist/' a tu servidor
```

## Troubleshooting 🔧

### "No se ve el catálogo"

- Verifica que tengas productos creados en el admin
- Revisa que `available` sea `true`
- Abre DevTools (F12) para ver errores

### "Las imágenes no cargan"

- Asegúrate que el bucket `product-images` existe en Supabase Storage
- Verifica las políticas RLS del bucket
- Comprueba que las imágenes se subieron correctamente

### "No puedo acceder a admin"

- Verifica que tu email está en la tabla `admin_users`
- Intenta con incógnito del navegador
- Revisa la sesión de autenticación en DevTools

## Próximas Mejoras 💡

- Carrito de compra
- Sistema de reseñas
- Notificaciones por email
- Panel de estadísticas
- Búsqueda full-text avanzada
- Historial de productos vendidos

## Soporte 📞

WhatsApp: +56 9 4972 8928

## Licencia 📄

MIT - Libre para usar y modificar

---

**¡Hecho con ❤️ para tu garage!**
