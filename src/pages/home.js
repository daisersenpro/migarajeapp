import { supabase, categoryIcons, categoryColors } from '../supabase.js';

export async function renderHome() {
  const app = document.getElementById('app');

  app.innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-light sticky-top">
      <div class="container-lg">
        <a class="navbar-brand" href="#/">
          <i class="bi bi-shop"></i> Mi Garaje
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav ms-auto">
            <li class="nav-item">
              <a class="nav-link" href="#/">Inicio</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="#/catalog">Catálogo</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="#/login"><i class="bi bi-box-arrow-in-right"></i> Admin</a>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <div class="hero">
      <div class="container-lg">
        <h1>Mi Garaje Venta</h1>
        <p>Encuentra increíbles oportunidades en artículos nuevos y usados</p>
        <a href="#/catalog" class="btn btn-light btn-lg">
          <i class="bi bi-search"></i> Ver Catálogo
        </a>
      </div>
    </div>

    <div class="container-lg">
      <h2 class="mb-4" style="font-weight: 700;">Categorías</h2>
      <div id="categoriesContainer" class="row g-3 mb-5">
        <div class="col-12 text-center">
          <div class="loading"></div>
        </div>
      </div>

      <h2 class="mb-4" style="font-weight: 700;">Últimos Productos</h2>
      <div id="productsContainer" class="row g-3 mb-5">
        <div class="col-12 text-center">
          <div class="loading"></div>
        </div>
      </div>
    </div>

    <footer class="footer">
      <div class="container-lg">
        <div class="row">
          <div class="col-md-4 mb-4">
            <h5 class="mb-3">Mi Garaje Venta</h5>
            <p class="text-muted">Tu plataforma para vender y comprar artículos locales fácilmente.</p>
          </div>
          <div class="col-md-4 mb-4">
            <h5 class="mb-3">Enlaces</h5>
            <ul class="list-unstyled">
              <li><a href="#/" class="footer-link">Inicio</a></li>
              <li><a href="#/catalog" class="footer-link">Catálogo</a></li>
              <li><a href="#/login" class="footer-link">Admin</a></li>
            </ul>
          </div>
          <div class="col-md-4 mb-4">
            <h5 class="mb-3">Contacto</h5>
            <p class="text-muted">
              <i class="bi bi-whatsapp"></i> +56 9 4972 8928
            </p>
          </div>
        </div>
        <hr class="bg-secondary-subtle">
        <p class="text-center text-muted mb-0">&copy; 2025 Mi Garaje Venta. Todos los derechos reservados.</p>
      </div>
    </footer>

    <a href="https://wa.me/56949728928" target="_blank" class="whatsapp-button" title="Contactar por WhatsApp">
      <i class="bi bi-whatsapp"></i>
    </a>
  `;

  // Load categories
  await loadCategories();

  // Load latest products
  await loadLatestProducts();
}

async function loadCategories() {
  try {
    const { data: categories, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');

    if (error) throw error;

    const container = document.getElementById('categoriesContainer');

    if (categories.length === 0) {
      container.innerHTML = `
        <div class="col-12">
          <div class="empty-state">
            <i class="bi bi-inbox"></i>
            <p>No hay categorías disponibles</p>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = categories.map(cat => `
      <div class="col-md-6 col-lg-4">
        <a href="#/catalog?category=${cat.id}" style="text-decoration: none;">
          <div class="category-card">
            <i class="bi ${categoryIcons[cat.name] || 'bi-box'}"></i>
            <h5 class="mb-2">${cat.name}</h5>
            ${cat.description ? `<p class="small mb-0" style="color: #64748b;">${cat.description}</p>` : ''}
          </div>
        </a>
      </div>
    `).join('');
  } catch (error) {
    console.error('Error loading categories:', error);
  }
}

async function loadLatestProducts() {
  try {
    const { data: products, error } = await supabase
      .from('products')
      .select(`
        *,
        categories(name),
        product_images(image_url, is_primary)
      `)
      .eq('available', true)
      .order('created_at', { ascending: false })
      .limit(6);

    if (error) throw error;

    const container = document.getElementById('productsContainer');

    if (products.length === 0) {
      container.innerHTML = `
        <div class="col-12">
          <div class="empty-state">
            <i class="bi bi-box"></i>
            <p>No hay productos disponibles</p>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = products.map(product => {
      const primaryImage = product.product_images?.find(img => img.is_primary)?.image_url
        || product.product_images?.[0]?.image_url
        || 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Crect fill=%22%23e2e8f0%22 width=%22100%22 height=%22100%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%2364748b%22 font-size=%2214%22%3ESin imagen%3C/text%3E%3C/svg%3E';

      return `
        <div class="col-md-6 col-lg-4">
          <div class="product-card">
            <div style="position: relative;">
              <img src="${primaryImage}" alt="${product.title}" class="product-image" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Crect fill=%22%23e2e8f0%22 width=%22100%22 height=%22100%22/%3E%3C/svg%3E'">
              <div class="product-badge ${product.condition}">${product.condition}</div>
            </div>
            <div class="product-body">
              <h6 class="product-title">${product.title}</h6>
              <p class="product-price">$${product.price.toLocaleString('es-CL')}</p>
              <p class="product-meta">
                <i class="bi bi-tag"></i> ${product.categories.name}
              </p>
              ${product.location ? `<p class="product-meta"><i class="bi bi-geo-alt"></i> ${product.location}</p>` : ''}
              <div class="product-actions">
                <a href="https://wa.me/56949728928?text=Hola,%20me%20interesa%20el%20producto:%20${encodeURIComponent(product.title)}" target="_blank" class="btn btn-sm btn-success flex-grow-1">
                  <i class="bi bi-whatsapp"></i> Preguntar
                </a>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  } catch (error) {
    console.error('Error loading products:', error);
  }
}
