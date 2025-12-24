import { supabase } from '../supabase.js';

let currentSection = 'products';

export async function renderAdmin() {
  const { data: { user } } = await supabase.auth.getUser();

  const app = document.getElementById('app');

  app.innerHTML = `
    <div class="admin-container">
      <div class="admin-header">
        <h3 class="mb-0">
          <i class="bi bi-speedometer2"></i> Panel de Administración
        </h3>
        <div>
          <span class="me-3">${user?.email}</span>
          <button class="btn btn-sm btn-outline-danger" id="logoutBtn">
            <i class="bi bi-box-arrow-right"></i> Salir
          </button>
        </div>
      </div>

      <div class="row g-0">
        <div class="col-md-3">
          <div class="admin-sidebar">
            <div class="admin-sidebar-item active" data-section="products">
              <i class="bi bi-box"></i> Productos
            </div>
            <div class="admin-sidebar-item" data-section="categories">
              <i class="bi bi-tags"></i> Categorías
            </div>
            <div class="admin-sidebar-item" data-section="settings">
              <i class="bi bi-gear"></i> Configuración
            </div>
          </div>
        </div>

        <div class="col-md-9">
          <div class="admin-content" id="adminContent">
            <!-- Content loaded dynamically -->
          </div>
        </div>
      </div>
    </div>
  `;

  // Setup navigation
  document.querySelectorAll('.admin-sidebar-item').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.admin-sidebar-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      currentSection = item.dataset.section;
      loadSection();
    });
  });

  // Setup logout
  document.getElementById('logoutBtn').addEventListener('click', async () => {
    await supabase.auth.signOut();
    window.location.hash = '/';
  });

  loadSection();
}

async function loadSection() {
  if (currentSection === 'products') {
    loadProductsSection();
  } else if (currentSection === 'categories') {
    loadCategoriesSection();
  } else if (currentSection === 'settings') {
    loadSettingsSection();
  }
}

async function loadProductsSection() {
  const content = document.getElementById('adminContent');
  const { data: { user } } = await supabase.auth.getUser();

  content.innerHTML = `
    <h3 class="mb-4">Gestionar Productos</h3>

    <div class="form-section">
      <h5 class="mb-4">Crear Nuevo Producto</h5>

      <form id="productForm">
        <div class="row">
          <div class="col-md-6 mb-3">
            <label class="form-label">Título</label>
            <input type="text" class="form-control" id="title" required>
          </div>
          <div class="col-md-6 mb-3">
            <label class="form-label">Categoría</label>
            <select class="form-select" id="category" required></select>
          </div>
        </div>

        <div class="row">
          <div class="col-md-6 mb-3">
            <label class="form-label">Precio (CLP)</label>
            <input type="number" class="form-control" id="price" min="0" step="1000" required>
          </div>
          <div class="col-md-6 mb-3">
            <label class="form-label">Condición</label>
            <select class="form-select" id="condition" required>
              <option value="nuevo">Nuevo</option>
              <option value="usado">Usado</option>
            </select>
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label">Ubicación</label>
          <input type="text" class="form-control" id="location" placeholder="Ej: Santiago, Providencia">
        </div>

        <div class="mb-3">
          <label class="form-label">Descripción</label>
          <textarea class="form-control" id="description" rows="4"></textarea>
        </div>

        <div class="mb-4">
          <label class="form-label">Imágenes</label>
          <div class="upload-area" id="uploadArea">
            <i class="bi bi-cloud-upload"></i>
            <p class="mb-0">Arrastra imágenes aquí o haz clic para seleccionar</p>
            <p class="small text-muted">PNG, JPG hasta 5MB</p>
            <input type="file" id="imageInput" multiple accept="image/*" style="display: none;">
          </div>
          <div id="imagePreview" class="row g-2 mt-3"></div>
        </div>

        <button type="submit" class="btn btn-success btn-lg">
          <i class="bi bi-check-circle"></i> Crear Producto
        </button>
      </form>
    </div>

    <div id="productsListContainer" class="form-section mt-5"></div>
  `;

  // Load categories
  const { data: categories } = await supabase.from('categories').select('*');
  const categorySelect = document.getElementById('category');
  categories?.forEach(cat => {
    const option = document.createElement('option');
    option.value = cat.id;
    option.textContent = cat.name;
    categorySelect.appendChild(option);
  });

  // Image upload
  const uploadArea = document.getElementById('uploadArea');
  const imageInput = document.getElementById('imageInput');

  uploadArea.addEventListener('click', () => imageInput.click());
  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.background = 'rgba(37, 99, 235, 0.15)';
  });
  uploadArea.addEventListener('dragleave', () => {
    uploadArea.style.background = '';
  });
  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.background = '';
    imageInput.files = e.dataTransfer.files;
    previewImages();
  });

  imageInput.addEventListener('change', previewImages);

  function previewImages() {
    const preview = document.getElementById('imagePreview');
    preview.innerHTML = '';
    for (let file of imageInput.files) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const col = document.createElement('div');
        col.className = 'col-4';
        col.innerHTML = `
          <div style="position: relative; border-radius: 8px; overflow: hidden;">
            <img src="${e.target.result}" style="width: 100%; height: 120px; object-fit: cover;">
            <div style="position: absolute; top: 5px; right: 5px;">
              <input type="radio" name="primaryImage" class="form-check-input" value="${file.name}" style="cursor: pointer;">
            </div>
          </div>
        `;
        preview.appendChild(col);
      };
      reader.readAsDataURL(file);
    }
  }

  // Form submission
  document.getElementById('productForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = e.target.querySelector('button');
    btn.disabled = true;
    btn.innerHTML = '<span class="loading" style="margin-right: 10px;"></span>Creando...';

    try {
      const title = document.getElementById('title').value;
      const category = document.getElementById('category').value;
      const price = parseFloat(document.getElementById('price').value);
      const condition = document.getElementById('condition').value;
      const location = document.getElementById('location').value;
      const description = document.getElementById('description').value;

      const { data: product, error } = await supabase
        .from('products')
        .insert({
          title,
          category_id: category,
          price,
          condition,
          location: location || null,
          description: description || null,
          admin_id: user.id,
          available: true
        })
        .select()
        .single();

      if (error) throw error;

      // Upload images
      const files = imageInput.files;
      const primaryImageName = document.querySelector('input[name="primaryImage"]:checked')?.value;

      for (let file of files) {
        const fileName = `${product.id}_${Date.now()}_${file.name}`;
        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName);

        await supabase
          .from('product_images')
          .insert({
            product_id: product.id,
            image_url: urlData.publicUrl,
            is_primary: file.name === primaryImageName
          });
      }

      alert('Producto creado exitosamente');
      e.target.reset();
      document.getElementById('imagePreview').innerHTML = '';
      loadProductsList();
    } catch (error) {
      alert('Error: ' + error.message);
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="bi bi-check-circle"></i> Crear Producto';
    }
  });

  loadProductsList();
}

async function loadProductsList() {
  const { data: { user } } = await supabase.auth.getUser();

  try {
    const { data: products } = await supabase
      .from('products')
      .select(`
        *,
        categories(name),
        product_images(image_url)
      `)
      .eq('admin_id', user.id)
      .order('created_at', { ascending: false });

    const container = document.getElementById('productsListContainer');

    if (!products?.length) {
      container.innerHTML = '<p class="text-muted">No hay productos creados</p>';
      return;
    }

    container.innerHTML = `
      <h5 class="mb-3">Tus Productos (${products.length})</h5>
      <div class="table-responsive">
        <table class="table table-hover">
          <thead>
            <tr>
              <th>Título</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            ${products.map(p => `
              <tr>
                <td><strong>${p.title}</strong></td>
                <td>${p.categories.name}</td>
                <td>$${p.price.toLocaleString('es-CL')}</td>
                <td>
                  <span class="badge ${p.available ? 'bg-success' : 'bg-danger'}">
                    ${p.available ? 'Disponible' : 'Vendido'}
                  </span>
                </td>
                <td>
                  <button class="btn btn-sm btn-warning" onclick="editProduct('${p.id}')">
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button class="btn btn-sm btn-danger" onclick="deleteProduct('${p.id}')">
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (error) {
    console.error('Error loading products:', error);
  }
}

async function loadCategoriesSection() {
  const content = document.getElementById('adminContent');

  content.innerHTML = `
    <h3 class="mb-4">Gestionar Categorías</h3>

    <div class="form-section">
      <h5 class="mb-4">Nueva Categoría</h5>

      <form id="categoryForm">
        <div class="row">
          <div class="col-md-6 mb-3">
            <label class="form-label">Nombre</label>
            <input type="text" class="form-control" id="catName" required>
          </div>
          <div class="col-md-6 mb-3">
            <label class="form-label">Descripción</label>
            <input type="text" class="form-control" id="catDescription">
          </div>
        </div>

        <button type="submit" class="btn btn-success">Crear Categoría</button>
      </form>
    </div>

    <div id="categoriesListContainer" class="form-section mt-5"></div>
  `;

  document.getElementById('categoryForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    try {
      const { error } = await supabase
        .from('categories')
        .insert({
          name: document.getElementById('catName').value,
          description: document.getElementById('catDescription').value || null
        });

      if (error) throw error;

      alert('Categoría creada');
      e.target.reset();
      loadCategoriesSection();
    } catch (error) {
      alert('Error: ' + error.message);
    }
  });

  loadCategoriesList();
}

async function loadCategoriesList() {
  try {
    const { data: categories } = await supabase.from('categories').select('*');

    const container = document.getElementById('categoriesListContainer');

    if (!categories?.length) {
      container.innerHTML = '<p class="text-muted">No hay categorías</p>';
      return;
    }

    container.innerHTML = `
      <h5 class="mb-3">Categorías Existentes</h5>
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            ${categories.map(c => `
              <tr>
                <td><strong>${c.name}</strong></td>
                <td>${c.description || '-'}</td>
                <td>
                  <button class="btn btn-sm btn-danger" onclick="deleteCategory('${c.id}')">
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (error) {
    console.error('Error loading categories:', error);
  }
}

async function loadSettingsSection() {
  const content = document.getElementById('adminContent');

  content.innerHTML = `
    <h3 class="mb-4">Configuración</h3>

    <div class="form-section">
      <h5 class="mb-4">Información de Contacto</h5>
      <p class="text-muted">
        <i class="bi bi-whatsapp"></i> WhatsApp: +56 9 4972 8928
      </p>
      <p class="text-muted">
        Los clientes pueden contactarte a través de WhatsApp directamente desde cada producto.
      </p>
    </div>

    <div class="form-section">
      <h5 class="mb-4">Cuenta</h5>
      <p class="text-muted">
        Para cambiar tu contraseña o email, por favor contacta con soporte.
      </p>
    </div>
  `;
}

window.deleteProduct = async (id) => {
  if (!confirm('¿Eliminar este producto?')) return;

  try {
    await supabase.from('products').delete().eq('id', id);
    alert('Producto eliminado');
    loadProductsList();
  } catch (error) {
    alert('Error: ' + error.message);
  }
};

window.deleteCategory = async (id) => {
  if (!confirm('¿Eliminar esta categoría?')) return;

  try {
    await supabase.from('categories').delete().eq('id', id);
    alert('Categoría eliminada');
    loadCategoriesList();
  } catch (error) {
    alert('Error: ' + error.message);
  }
};
