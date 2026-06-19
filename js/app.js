let products = [];
let allBrands = [];

async function loadProducts() {
    products = await supabase.getProducts();
    extractBrands();
    renderProducts(products);
    populateBrandFilter();
}

function extractBrands() {
    const brands = new Set();
    products.forEach(p => {
        if (p.brand && p.brand.trim() !== '') {
            brands.add(p.brand.trim());
        }
    });
    allBrands = Array.from(brands).sort();
}

function populateBrandFilter() {
    const select = document.getElementById('brandFilter');
    if (!select) return;
    select.innerHTML = '<option value="all">جميع الماركات</option>' +
        allBrands.map(b => `<option value="${b}">${b}</option>`).join('');
}

function filterByBrand() {
    const brand = document.getElementById('brandFilter').value;
    if (brand === 'all') {
        renderProducts(products);
    } else {
        renderProducts(products.filter(p => p.brand === brand));
    }
}

// ===== POPUP MESSAGE =====
function showPopup(message, type) {
    const existing = document.querySelector('.stock-popup');
    if (existing) existing.remove();
    
    const popup = document.createElement('div');
    popup.className = 'stock-popup';
    popup.innerHTML = `
        <div class="stock-popup-content ${type}">
            <div class="popup-icon">${type === 'error' ? '❌' : type === 'warning' ? '⚠️' : '✅'}</div>
            <p>${message}</p>
        </div>
    `;
    document.body.appendChild(popup);
    setTimeout(() => popup.classList.add('show'), 10);
    setTimeout(() => {
        popup.classList.remove('show');
        setTimeout(() => popup.remove(), 300);
    }, 3000);
}

// ===== CART =====
function getCart() {
    return JSON.parse(localStorage.getItem('yellowDayCart') || '[]');
}

function saveCart(cart) {
    localStorage.setItem('yellowDayCart', JSON.stringify(cart));
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    
    if (!product || !product.inStock) {
        showPopup(`❌ عذراً، ${product ? product.nameAr : 'هذا المنتج'} غير متوفر حالياً`, 'error');
        return;
    }
    
    let cart = getCart();
    const existing = cart.find(item => item.productId === productId);
    const currentQty = existing ? existing.quantity : 0;
    
    if (currentQty + 1 > product.stockQuantity) {
        showPopup(`⚠️ عذراً، لا يمكن إضافة المزيد. الكمية المتاحة من ${product.nameAr} هي ${product.stockQuantity} فقط`, 'warning');
        return;
    }
    
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ productId: productId, quantity: 1 });
    }
    saveCart(cart);
    updateCartCount();
    
    const btn = document.querySelector(`.add-to-cart[data-id="${productId}"]`);
    if (btn) {
        btn.textContent = '✓ تمت الإضافة';
        btn.classList.add('added');
        setTimeout(() => {
            btn.textContent = 'أضف للسلة';
            btn.classList.remove('added');
        }, 1500);
    }
}

function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const el = document.getElementById('cartCount');
    if (el) {
        el.textContent = count;
        el.style.display = count > 0 ? 'flex' : 'none';
    }
}

function getStockLabel(product) {
    if (!product.inStock) {
        return '<span class="stock-badge out-of-stock">❌ غير متوفر</span>';
    }
    if (product.stockQuantity <= 3) {
        return `<span class="stock-badge low-stock">⚠️ فقط ${product.stockQuantity} متبقي</span>`;
    }
    return '<span class="stock-badge in-stock">✅ متوفر</span>';
}

function renderProducts(productList) {
    const list = productList || products;
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    if (list.length === 0) {
        grid.innerHTML = '<p style="text-align:center;grid-column:1/-1;padding:40px;color:#888;">لا توجد منتجات</p>';
        return;
    }
    grid.innerHTML = list.map(p => `
        <div class="product-card ${!p.inStock ? 'out-of-stock-card' : ''}" onclick="${p.inStock ? `window.location.href='product.html?id=${p.id}'` : ''}">
            <div class="product-image" style="background:${p.imageColor}; ${!p.inStock ? 'opacity:0.5;' : ''}">
                <span class="product-image-text">${p.name}</span>
                ${!p.inStock ? '<div class="sold-out-overlay">نفذت الكمية</div>' : ''}
            </div>
            <div class="product-info">
                <h3>${p.nameAr}</h3>
                ${p.brand ? `<p class="product-brand">🏷️ ${p.brand}</p>` : ''}
                ${p.ingredient ? `<p class="product-ingredient">💊 ${p.ingredient}</p>` : ''}
                <p class="desc">${p.desc}</p>
                <div class="stock-row">${getStockLabel(p)}</div>
                <div class="price-row">
                    <span class="price">${p.price} <span>دولار</span></span>
                    <button class="add-to-cart ${!p.inStock ? 'disabled-btn' : ''}" data-id="${p.id}" 
                        onclick="event.stopPropagation(); addToCart(${p.id})"
                        ${!p.inStock ? 'disabled' : ''}>
                        ${!p.inStock ? 'غير متوفر' : 'أضف للسلة'}
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

document.addEventListener('DOMContentLoaded', async function() {
    await loadProducts();
    updateCartCount();
    
    const searchBar = document.querySelector('.search-bar');
    if (searchBar) {
        searchBar.placeholder = 'ابحث عن منتج، مادة فعالة، ماركة...';
        searchBar.addEventListener('input', function(e) {
            const q = e.target.value.toLowerCase();
            renderProducts(products.filter(p => 
                p.name.toLowerCase().includes(q) || 
                p.nameAr.includes(q) || 
                (p.desc && p.desc.includes(q)) ||
                (p.ingredient && p.ingredient.includes(q)) ||
                (p.category && p.category.includes(q)) ||
                (p.brand && p.brand.includes(q))
            ));
        });
    }
    
    const user = JSON.parse(localStorage.getItem('yellowDayUser'));
    const display = document.getElementById('userNameDisplay');
    if (display && user) {
        display.textContent = '👤 ' + user.name;
        display.href = 'account.html';
    }
});
// ===== VISITOR COUNTER =====
(function() {
    let total = parseInt(localStorage.getItem('yellowDayTotalVisitors') || '0');
    total += 1;
    localStorage.setItem('yellowDayTotalVisitors', total.toString());
})();
