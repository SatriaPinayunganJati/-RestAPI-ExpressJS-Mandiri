const apiUrl = '/api/products';
const form = document.getElementById('product-form');
const productsList = document.getElementById('products-list');
const searchInput = document.getElementById('search-query');
const feedback = document.getElementById('feedback');
const submitButton = document.getElementById('submit-button');
const cancelButton = document.getElementById('cancel-button');
const formTitle = document.getElementById('form-title');
const productIdInput = document.getElementById('product-id');
const addProductButton = document.getElementById('add-product-button');
const summaryTotalProducts = document.getElementById('summary-total-products');
const summaryTotalStock = document.getElementById('summary-total-stock');
const summaryInventoryValue = document.getElementById('summary-inventory-value');
const summaryTrendingCount = document.getElementById('summary-trending-count');
let editingProductId = null;
let productsCache = [];

const predefinedCategories = ['ATK', 'Fotocopy', 'Alat Tulis'];

function showMessage(message, type = 'success') {
    feedback.innerHTML = `<div class="message ${type}">${message}</div>`;
    setTimeout(() => {
    feedback.innerHTML = '';
    }, 3000);
}

function resetForm() {
    editingProductId = null;
    formTitle.textContent = 'Tambah Produk';
    submitButton.textContent = 'Simpan Produk';
    cancelButton.hidden = true;
    productIdInput.value = '';
    form.reset();
}

function getCategoryIcon(category) {
    const map = {
    ATK: '📝',
    Fotocopy: '📄',
    'Alat Tulis': '🖊️',
    };
    return map[category] || '📦';
}

function renderProducts(products) {
    if (!products.length) {
    const query = searchInput?.value?.trim();
    productsList.innerHTML = `
      <div class="empty-state">
        <p>${query ? 'Produk tidak ditemukan.' : 'Belum ada produk. Tambahkan produk baru sekarang.'}</p>
      </div>
    `;
    return;
  }

  productsList.innerHTML = products.map((product) => {
    const trendingLabel = Number(product.stock) <= 50 ? '<span class="product-tag trending">Trending</span>' : '';
    return `
    <article class="product-card">
      <div class="product-card-header">
        <div class="product-icon">${getCategoryIcon(product.category)}</div>
        <div>
          <h3>${product.name}</h3>
          <div class="product-badge-row">
            <span class="product-badge">${product.category}</span>
            ${trendingLabel}
          </div>
        </div>
      </div>
      <div class="product-meta">
        <div>
          <span>Harga</span>
          <strong>Rp ${product.price.toLocaleString('id-ID')}</strong>
        </div>
        <div>
          <span>Stok</span>
          <strong>${product.stock} unit</strong>
        </div>
      </div>
      <div class="product-actions">
        <button class="action-button edit" data-action="edit" data-id="${product.id}">Edit</button>
        <button class="action-button delete" data-action="delete" data-id="${product.id}">Hapus</button>
      </div>
    </article>
  `;
  }).join('');
}

function fillForm(product) {
    editingProductId = product.id;
    formTitle.textContent = 'Edit Produk';
    submitButton.textContent = 'Perbarui Produk';
    cancelButton.hidden = false;
    productIdInput.value = product.id;
    form.name.value = product.name;
    form.price.value = product.price;
    form.stock.value = product.stock;

    const categorySelect = form.category;
    const existingOption = categorySelect.querySelector(`option[value="${product.category}"]`);
    
    if (!existingOption && product.category) {
    const customOption = document.createElement('option');
    customOption.value = product.category;
    customOption.textContent = product.category;
    categorySelect.appendChild(customOption);
    }
    
    categorySelect.value = product.category || '';
}

async function loadProducts() {
    productsList.innerHTML = 'Memuat produk...';

    try {
    const response = await fetch(apiUrl);
    const result = await response.json();

    if (result.success) {
        productsCache = result.data;
        renderStats(productsCache);
        renderProducts(filterProducts(searchInput.value));
    } else {
        productsList.innerHTML = `<p class="message error">${result.message || 'Gagal memuat produk'}</p>`;
    }
    } catch (error) {
    productsList.innerHTML = '<p class="message error">Tidak dapat terhubung ke server.</p>';
    }
}

function renderStats(products) {
    const totalProducts = products.length;
    const totalStock = products.reduce((sum, product) => sum + Number(product.stock), 0);
    const inventoryValue = products.reduce((sum, product) => sum + Number(product.price) * Number(product.stock), 0);
    const trendingCount = products.filter((product) => Number(product.stock) <= 20).length;

    summaryTotalProducts.textContent = totalProducts;
    summaryTotalStock.textContent = totalStock;
    summaryInventoryValue.textContent = `Rp ${inventoryValue.toLocaleString('id-ID')}`;
    summaryTrendingCount.textContent = trendingCount;
}

function filterProducts(query) {
    const search = String(query || '').trim().toLowerCase();

    return productsCache.filter((product) => {
    const content = `${product.name} ${product.category} ${product.stock} ${product.price}`.toLowerCase();
    return !search || content.includes(search);
    });
}

async function submitProduct(event) {
    event.preventDefault();
    submitButton.disabled = true;
    submitButton.textContent = 'Menyimpan...';

    const formData = new FormData(form);
    const payload = {
    name: formData.get('name').trim(),
    price: Number(formData.get('price')),
    stock: Number(formData.get('stock')),
    category: formData.get('category'),
    };

    const url = editingProductId ? `${apiUrl}/${editingProductId}` : apiUrl;
    const method = editingProductId ? 'PUT' : 'POST';

    try {
    const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    const result = await response.json();

    if (response.ok && result.success) {
        showMessage(editingProductId ? 'Produk berhasil diperbarui.' : 'Produk berhasil ditambahkan.', 'success');
        resetForm();
        loadProducts();
    } else {
        showMessage(result.message || 'Terjadi kesalahan saat menyimpan produk.', 'error');
    }
    } catch (error) {
    showMessage('Tidak dapat menghubungi server.', 'error');
    } finally {
    submitButton.disabled = false;
    submitButton.textContent = editingProductId ? 'Perbarui Produk' : 'Simpan Produk';
    }
}

function handleActionClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === 'edit') {
    loadProductForEdit(id);
    return;
    }

    if (action === 'delete') {
    deleteProduct(id);
    }
}

async function loadProductForEdit(id) {
    try {
    const response = await fetch(`${apiUrl}/${id}`);
    const result = await response.json();

    if (result.success) {
        fillForm(result.data);
    } else {
        showMessage(result.message || 'Gagal memuat produk untuk diedit.', 'error');
    }
    } catch (error) {
    showMessage('Tidak dapat terhubungi ke server.', 'error');
    }
}

async function deleteProduct(id) {
    const confirmed = confirm('Yakin ingin menghapus produk ini?');
    if (!confirmed) return;

    try {
    const response = await fetch(`${apiUrl}/${id}`, { method: 'DELETE' });
    const result = await response.json();

    if (response.ok && result.success) {
        showMessage('Produk berhasil dihapus.', 'success');
        if (editingProductId === Number(id)) {
        resetForm();
        }
        loadProducts();
    } else {
        showMessage(result.message || 'Gagal menghapus produk.', 'error');
    }
    } catch (error) {
    showMessage('Tidak dapat menghubungi server.', 'error');
    }
}

form.addEventListener('submit', submitProduct);
cancelButton.addEventListener('click', resetForm);
searchInput.addEventListener('input', () => renderProducts(filterProducts(searchInput.value)));
addProductButton.addEventListener('click', () => {
  resetForm();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
productsList.addEventListener('click', handleActionClick);

loadProducts();
