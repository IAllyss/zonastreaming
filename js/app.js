/* ===============================
   Tienda Starter: lógica básica
   =============================== */

// Datos de ejemplo. Reemplaza por tu API/DB.
const PRODUCTS = [
  { id: 1, name: "Netflix Perfil", price: 35, image: "img/netflix.png", tags:["Streaming"], popular: true },
  { id: 2, name: "Netflx Completa", price: 159, image: "img/netflix.png", tags:["Streaming"], popular: true },
  { id: 3, name: "None", price: 199, image: "img/placeholder.svg", tags:["None"], popular: false },
  { id: 4, name: "None", price: 549, image: "img/placeholder.svg", tags:["None"], popular: true },
  { id: 5, name: "None", price: 159, image: "img/placeholder.svg", tags:["None"], popular: false },
  { id: 6, name: "None", price: 129, image: "img/placeholder.svg", tags:["None"], popular: false },
  { id: 7, name: "None", price: 99, image: "img/placeholder.svg", tags:["None"], popular: true },
  { id: 8, name: "None", price: 279, image: "img/placeholder.svg", tags:["None"], popular: false },
];

// WhatsApp centralizado
const WHATSAPP_LINK = "https://wa.me/524562173950?text=Hola%20me%20interesa%20tu%20tienda";

// Estado simple de carrito
let cart = loadCart();

const els = {
  grid: document.getElementById('productsGrid'),
  sort: document.getElementById('sortSelect'),
  searchForm: document.querySelector('.search'),
  searchInput: document.getElementById('searchInput'),
  openCartBtn: document.getElementById('openCartBtn'),
  closeCartBtn: document.getElementById('closeCartBtn'),
  backdrop: document.getElementById('backdrop'),
  cartDrawer: document.getElementById('cartDrawer'),
  cartItems: document.getElementById('cartItems'),
  cartTotal: document.getElementById('cartTotal'),
  cartCount: document.getElementById('cartCount'),
  checkoutBtn: document.getElementById('checkoutBtn'),
};

// Render inicial
document.getElementById('year').textContent = new Date().getFullYear();
renderProducts(PRODUCTS);
renderCart();
syncCheckoutState();

// Eventos
els.sort.addEventListener('change', () => {
  const sorted = sortProducts([...PRODUCTS], els.sort.value);
  renderProducts(applySearch(sorted, els.searchInput.value));
});

els.searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = els.searchInput.value.trim();
  const data = sortProducts([...PRODUCTS], els.sort.value);
  renderProducts(applySearch(data, q));
});

// Ícono del carrito: SOLO abre el panel
els.openCartBtn.addEventListener('click', openCart);

els.closeCartBtn.addEventListener('click', closeCart);
els.backdrop.addEventListener('click', closeCart);

// Botón “Pagar” del panel: solo si hay items
els.checkoutBtn.addEventListener('click', () => {
  if (count(cart) === 0) {
    alert('Tu carrito está vacío.');
    openCart();
    return;
  }
  window.location.href = 'checkout.html';
});

// ====== Render helpers ======
function renderProducts(list){
  els.grid.innerHTML = '';
  list.forEach(p => {
    const li = document.createElement('article');
    li.className = 'card';
    li.setAttribute('role','listitem');
    li.innerHTML = `
      <div class="card__img"><img src="${p.image}" alt="${p.name}"></div>
      <div class="card__body">
        <h3>${p.name}</h3>
        <div class="muted">#${p.tags.join(' #')}</div>
        <div class="price">$${p.price.toFixed(2)}</div>
        <div class="qty">
          <button class="icon-btn" data-minus aria-label="Quitar uno">-</button>
          <input type="number" value="1" min="1" aria-label="Cantidad" style="width:64px;background:var(--surface);color:var(--text);border:1px solid var(--border);border-radius:.5rem;padding:.3rem .4rem;">
          <button class="icon-btn" data-plus aria-label="Agregar uno">+</button>
        </div>
        <div class="card__actions">
          <button class="btn btn-primary" data-add>Agregar al carrito</button>
          <a class="btn btn-whatsapp btn-small" href="${WHATSAPP_LINK}" target="_blank" rel="noopener" aria-label="Preguntar por WhatsApp">Preguntar</a>
        </div>
      </div>
    `;
    const input = li.querySelector('input[type=number]');
    li.querySelector('[data-minus]').addEventListener('click', () => { input.stepDown(); });
    li.querySelector('[data-plus]').addEventListener('click', () => { input.stepUp(); });
    li.querySelector('[data-add]').addEventListener('click', () => {
      addToCart(p, parseInt(input.value, 10) || 1);
    });
    els.grid.appendChild(li);
  });
}

function renderCart(){
  els.cartItems.innerHTML = '';
  if(cart.items.length === 0){
    els.cartItems.innerHTML = '<p class="muted">Tu carrito está vacío.</p>';
  } else {
    cart.items.forEach(item => {
      const row = document.createElement('div');
      row.className = 'cart-row';
      row.innerHTML = `
        <img src="${item.image}" alt="${item.name}">
        <div>
          <div class="name">${item.name}</div>
          <div class="muted">$${item.price.toFixed(2)} × ${item.qty}</div>
        </div>
        <div style="display:flex;align-items:center;gap:.3rem;">
          <button class="icon-btn" aria-label="menos" data-dec>−</button>
          <span>${item.qty}</span>
          <button class="icon-btn" aria-label="más" data-inc>＋</button>
          <button class="remove" aria-label="Eliminar">Eliminar</button>
        </div>
      `;
      row.querySelector('[data-dec]').addEventListener('click', () => updateQty(item.id, item.qty - 1));
      row.querySelector('[data-inc]').addEventListener('click', () => updateQty(item.id, item.qty + 1));
      row.querySelector('.remove').addEventListener('click', () => removeFromCart(item.id));
      els.cartItems.appendChild(row);
    });
  }
  els.cartTotal.textContent = money(total(cart));
  els.cartCount.textContent = count(cart);
  els.openCartBtn.setAttribute('aria-expanded', String(!els.cartDrawer.hidden));
  saveCart();
  syncCheckoutState();
}

// ====== Cart ops ======
function addToCart(product, qty=1){
  const found = cart.items.find(i => i.id === product.id);
  if(found){ found.qty += qty; } else {
    cart.items.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty });
  }
  renderCart();
  openCart();
}

function updateQty(id, qty){
  const it = cart.items.find(i => i.id === id);
  if(!it) return;
  if(qty <= 0){ removeFromCart(id); return; }
  it.qty = qty;
  renderCart();
}

function removeFromCart(id){
  cart.items = cart.items.filter(i => i.id !== id);
  renderCart();
}

function total(state){
  return state.items.reduce((sum, i) => sum + i.price * i.qty, 0);
}
function count(state){
  return state.items.reduce((sum, i) => sum + i.qty, 0);
}

function saveCart(){
  localStorage.setItem('cart', JSON.stringify(cart));
}
function loadCart(){
  try{
    return JSON.parse(localStorage.getItem('cart')) || { items: [] };
  }catch{ return { items: [] }; }
}

// ====== UI helpers ======
function openCart(){
  els.cartDrawer.hidden = false;
  els.openCartBtn.setAttribute('aria-expanded','true');
}
function closeCart(){
  els.cartDrawer.hidden = true;
  els.openCartBtn.setAttribute('aria-expanded','false');
}
function money(n){ return `$${n.toFixed(2)}`; }
function syncCheckoutState(){
  const hasItems = count(cart) > 0;
  els.checkoutBtn.disabled = !hasItems;
  els.checkoutBtn.setAttribute('aria-disabled', String(!hasItems));
}

// ====== Utils ======
function sortProducts(list, mode){
  switch(mode){
    case 'price-asc': return list.sort((a,b)=>a.price-b.price);
    case 'price-desc': return list.sort((a,b)=>b.price-a.price);
    case 'name-asc': return list.sort((a,b)=>a.name.localeCompare(b.name));
    case 'name-desc': return list.sort((a,b)=>b.name.localeCompare(a.name));
    default: return list.sort((a,b)=>Number(b.popular)-Number(a.popular));
  }
}
function applySearch(list, q){
  if(!q) return list;
  const s = q.toLowerCase();
  return list.filter(p =>
    p.name.toLowerCase().includes(s) ||
    p.tags.some(t=>t.toLowerCase().includes(s))
  );
}