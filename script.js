const products = [...document.querySelectorAll('.product-card')];
const filterButtons = [...document.querySelectorAll('.filter')];
const count = document.querySelector('.cart-count');
const toast = document.querySelector('.toast');

let bag = JSON.parse(localStorage.getItem('bijoux-bag') || '[]');
let currentFilter = 'all';
let query = '';
let toastTimer;

function renderBag() {
  bag.forEach(item => {
    if (!item.price) {
      const card = products.find(product => product.querySelector('img').getAttribute('src') === item.image);
      item.price = Number(card?.dataset.price || 50);
    }
  });
  count.textContent = bag.reduce((total, item) => total + item.quantity, 0);

  document.querySelector('.bag-items').innerHTML = bag.map(item => `
    <div class="bag-item">
      <img src="${item.image}" alt="">
      <div>
        <strong>${item.name}</strong>
        <small>${item.quantity} × ${item.price} MAD</small>
      </div>
      <button type="button" class="remove-item"
        data-image="${item.image}" aria-label="Remove ${item.name}">×</button>
    </div>
  `).join('');

  document.querySelector('.bag-empty').hidden = bag.length > 0;

  const total = bag.reduce((sum, item) => sum + item.quantity * item.price, 0);
  document.querySelector('.bag-total').textContent = `${total} MAD`;
  localStorage.setItem('bijoux-bag', JSON.stringify(bag));
}

function showProducts() {
  let visible = 0;

  products.forEach(card => {
    const matchesCategory =
      currentFilter === 'all' ||
      card.dataset.category === currentFilter;

    const matchesSearch =
      card.dataset.name.toLowerCase().includes(query);

    card.hidden = !(matchesCategory && matchesSearch);

    if (!card.hidden) {
      visible++;
    }
  });

  document.querySelector('.empty-state').hidden = visible !== 0;
}

function setFilter(value) {
  currentFilter = value;

  filterButtons.forEach(button => {
    button.classList.toggle('active', button.dataset.filter === value);
  });

  showProducts();
}

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    setFilter(button.dataset.filter);
  });
});

document.querySelectorAll('.category-card').forEach(link => {
  link.addEventListener('click', () => {
    setFilter(link.dataset.filter);
  });
});

document.querySelectorAll('.add-button').forEach(button => {
  button.addEventListener('click', () => {
    const card = button.closest('.product-card');
    const name = card.querySelector('h3').textContent;
    const image = card.querySelector('img').getAttribute('src');
    const price = Number(card.dataset.price);
    const existing = bag.find(item => item.image === image);

    if (existing) {
      existing.quantity++;
    } else {
      bag.push({
        name,
        image,
        price,
        quantity: 1
      });
    }

    renderBag();

    toast.textContent = `${name} added to your bag`;
    toast.classList.add('visible');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('visible');
    }, 2200);
  });
});

const bagOverlay = document.querySelector('.bag-overlay');

document.querySelector('.cart-link').addEventListener('click', () => {
  renderBag();
  bagOverlay.hidden = false;
  document.querySelector('.bag-close').focus();
});

document.querySelector('.bag-close').addEventListener('click', () => {
  bagOverlay.hidden = true;
});

document.querySelector('.continue-shopping').addEventListener('click', () => {
  bagOverlay.hidden = true;
});

bagOverlay.addEventListener('click', event => {
  if (event.target === bagOverlay) {
    bagOverlay.hidden = true;
  }
});

document.querySelector('.bag-items').addEventListener('click', event => {
  const button = event.target.closest('.remove-item');

  if (!button) return;

  bag = bag.filter(item => item.image !== button.dataset.image);
  renderBag();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    bagOverlay.hidden = true;
  }
});

const searchBox = document.querySelector('.search-box');

document.querySelector('.search-toggle').addEventListener('click', () => {
  searchBox.hidden = !searchBox.hidden;

  if (!searchBox.hidden) {
    searchBox.querySelector('input').focus();
  }
});

searchBox.querySelector('input').addEventListener('input', event => {
  query = event.target.value.trim().toLowerCase();
  showProducts();

  document.querySelector('#collection').scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
});

document.querySelector('.search-close').addEventListener('click', () => {
  searchBox.hidden = true;
  searchBox.querySelector('input').value = '';
  query = '';
  showProducts();
});

const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';

  menuToggle.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
});

nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});

document.querySelector('#year').textContent = new Date().getFullYear();

renderBag();