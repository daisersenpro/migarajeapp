import { supabase, categoryIcons } from '../supabase.js';

export async function renderCatalog() {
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
              <a class="nav-link active" href="#/catalog">Catálogo</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="#/login"><i class="bi bi-box-arrow-in-right"></i> Admin</a>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <div class="container-lg" style="margin-top: 30px; margin-bottom: 60px;">
      <h1 class="mb-4" style="font-weight: 700;">Catálogo de Productos</h1>

      <div class="row">
        <div class="col-lg-3 mb-4">
          <div class="filter-section">
            <div class="filter-title">Filtros</div>

            <div class="mb-3">
              <label class="form-label">Buscar</label>
              <input type="text" class="form-control" id="searchInput" placeholder="Nombre del producto...">
            </div>

            <div class="mb-3">
              <label class="form-label">Categoría</label>
              <select class="form-select" id="categoryFilter">
                <option value="">Todas las categorías</option>
              </select>
            </div>

            <div class="mb-3">
              <label class="form-label">Condición</label>
              <select class="form-select" id="conditionFilter">
                <option value="">Todas</option>
                <option value="nuevo">Nuevo</option>
                <option value="usado">Usado</option>
              </select>
            </div>

            <div class="mb-3">
              <label class="form-label">Rango de precio</label>
              <div class="mb-2">
                <input type="number" class="form-control form-control-sm" id="priceMin" placeholder="Mínimo">
              </div>
              <div>
                <input type="number" class="form-control form-control-sm" id="priceMax" placeholder="Máximo">
              </div>
            </div>

            <button class="btn btn-primary w-100" id="applyFiltersBtn">Aplicar Filtros</button>
            <button class="btn btn-light w-100 mt-2" id="clearFiltersBtn">Limpiar</button>
          </div>
        </div>

        <div class="col-lg-9">
          <div id="productsContainer" class="row g-3">
            <div class="col-12 text-center">
              <div class="loading"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <a href="https://wa.me/56949728928" target="_blank" class="whatsapp-button" title="Contactar por WhatsApp">
      <i class="bi bi-whatsapp"></i>
    </a>
  `;

  await loadCategories();
  await loadProducts();

  // Event listeners
  document.getElementById('applyFiltersBtn').addEventListener('click', () => loadProducts());
  document.getElementById('clearFiltersBtn').addEventListener('click', () => {
    document.getElementById('searchInput').value = '';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('conditionFilter').value = '';
    document.getElementById('priceMin').value = '';
    document.getElementById('priceMax').value = '';
    loadProducts();
  });

  document.getElementById('searchInput').addEventListener('keyup', () => loadProducts());
}

async function loadCategories() {
  try {
    const { data: categories } = await supabase
      .from('categories')
      .select('*')
      .order('name');

    const select = document.getElementById('categoryFilter');
    const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
    const selectedCategory = urlParams.get('category');

    categories?.forEach(cat => {
      const option = document.createElement('option');
      option.value = cat.id;
      option.textContent = cat.name;
      if (cat.id === selectedCategory) option.selected = true;
      select.appendChild(option);
    });
  } catch (error) {
    console.error('Error loading categories:', error);
  }
}

async function loadProducts() {
  try {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;
    const condition = document.getElementById('conditionFilter').value;
    const priceMin = parseInt(document.getElementById('priceMin').value) || 0;
    const priceMax = parseInt(document.getElementById('priceMax').value) || Infinity;

    let query = supabase
      .from('products')
      .select(`
        *,
        categories(name),
        product_images(image_url, is_primary)
      `)
      .eq('available', true);

    if (category) query = query.eq('category_id', category);
    if (condition) query = query.eq('condition', condition);

    const { data: products, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;

    let filtered = products || [];

    if (search) {
      filtered = filtered.filter(p => p.title.toLowerCase().includes(search));
    }

    filtered = filtered.filter(p => p.price >= priceMin && p.price <= priceMax);

    const container = document.getElementById('productsContainer');

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="col-12">
          <div class="empty-state">
            <i class="bi bi-search"></i>
            <p>No se encontraron productos</p>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(product => {
      const primaryImage = product.product_images?.find(img => img.is_primary)?.image_url
        || product.product_images?.[0]?.image_url
        || 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Crect fill=%22%23e2e8f0%22 width=%22100%22 height=%22100%22/%3E%3C/svg%3E';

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
              ${product.description ? `<p class="small text-muted mb-2">${product.description.substring(0, 60)}...</p>` : ''}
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
