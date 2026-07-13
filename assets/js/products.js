(() => {
  const $ = (sel) => document.querySelector(sel);

  const cartCountEl = $('#cartCount');
  const searchInput = $('#searchInput');
  const categoriesEl = $('#categories');
  const cardsGrid = $('#booksGrid');

  const toastEl = document.createElement('div');
  toastEl.className = 'toast';
  toastEl.innerHTML = '<span class="dot"></span><div class="msg"><span class="strong">Added</span> to cart</div>';
  document.body.appendChild(toastEl);

  const defaultBooks = [
    { id: 'b1', title: 'The Clean Code Companion', author: 'A. Martin', category: 'Programming', price: 18.99, oldPrice: 29.99, sale: '40% OFF', imageUrl: 'https://via.placeholder.com/160x220.png?text=Clean+Code' },
    { id: 'b2', title: 'JavaScript for Everyone', author: 'K. Brown', category: 'Programming', price: 15.49, oldPrice: 24.99, sale: '38% OFF', imageUrl: 'https://via.placeholder.com/160x220.png?text=JavaScript' },
    { id: 'b3', title: 'Data Science in Practice', author: 'S. Nguyen', category: 'Data', price: 22.5, oldPrice: 35.0, sale: '36% OFF', imageUrl: 'https://via.placeholder.com/160x220.png?text=Data+Science' },
    { id: 'b4', title: 'UI Design Essentials', author: 'J. Lee', category: 'Design', price: 19.75, oldPrice: 31.5, sale: '37% OFF', imageUrl: 'https://via.placeholder.com/160x220.png?text=UI+Design' },
    { id: 'b5', title: 'Deep Focus Notes', author: 'M. Patel', category: 'Productivity', price: 12.99, oldPrice: 21.99, sale: '41% OFF', imageUrl: 'https://via.placeholder.com/160x220.png?text=Deep+Focus' },
    { id: 'b6', title: 'Cybersecurity Basics', author: 'T. Garcia', category: 'Security', price: 17.25, oldPrice: 27.99, sale: '38% OFF', imageUrl: 'https://via.placeholder.com/160x220.png?text=Cybersecurity' }
  ];


  let cartCount = 0;
  let activeCategory = 'All';

  const storageKey = 'saleBooks.shop.books';

  function computeSaleLabel(oldPrice, price) {
    const oldP = Number(oldPrice);
    const p = Number(price);
    if (!Number.isFinite(oldP) || !Number.isFinite(p) || oldP <= 0) return '0% OFF';
    const pct = Math.round(((oldP - p) / oldP) * 100);
    const safe = Math.max(0, Math.min(90, pct));
    return `${safe}% OFF`;
  }

  function loadBooks() {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return [...defaultBooks];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) return [...defaultBooks];

      return parsed.map((b, idx) => {
        const price = Number(b.price);
        const oldPrice = Number(b.oldPrice);
        return {
          id: String(b.id || `u${idx + 1}`),
          title: String(b.title || '').trim() || `Untitled ${idx + 1}`,
          author: String(b.author || '').trim() || 'Unknown',
          category: String(b.category || '').trim() || 'General',
          price: Number.isFinite(price) ? price : 0,
          oldPrice: Number.isFinite(oldPrice) ? oldPrice : price,
          sale: String(b.sale || computeSaleLabel(oldPrice, price)),
          imageUrl: b.imageUrl ? String(b.imageUrl) : undefined
        };

      });
    } catch {
      return [...defaultBooks];
    }
  }

  let books = loadBooks();

  function getCategoriesFromBooks(list) {
    return ['All', ...Array.from(new Set(list.map(b => b.category)))];
  }

  let categories = getCategoriesFromBooks(books);

  function formatMoney(n) {
    return n.toFixed(2);
  }

  function makeBookCard(book) {
    const coverLetter = book.title.trim()[0]?.toUpperCase() || 'B';
    const coverContent = book.imageUrl
      ? `<span class="cover-letter">${coverLetter}</span><img src="${book.imageUrl}" alt="${book.title} cover" loading="lazy" onerror="this.remove()" />`
      : coverLetter;

    const el = document.createElement('article');
    el.className = 'card';
    el.dataset.category = book.category;
    el.innerHTML = `
      <div class="card-top">
        <a class="cover" aria-hidden="true" href="${book.imageUrl || '#'}" ${book.imageUrl ? 'target="_blank" rel="noreferrer"' : ''}>
          ${coverContent}
        </a>
        <div class="book-meta">
          <h4>${book.title}</h4>
          <div class="author">by ${book.author}</div>
        </div>
        <div class="sale">${book.sale}</div>
      </div>


      <div class="price-row">
        <div class="price">
          <div class="now">$${formatMoney(book.price)}</div>
          <div class="old">$${formatMoney(book.oldPrice)}</div>
        </div>
      </div>

      <div class="card-actions">
        <button class="btn add-to-cart" data-id="${book.id}">
          <span style="font-weight:950">Add to Cart</span>
        </button>
      </div>
    `;

    el.querySelector('.add-to-cart').addEventListener('click', () => {
      cartCount += 1;
      if (cartCountEl) cartCountEl.textContent = cartCount;
      showToast();
    });

    return el;
  }

  function showToast() {
    toastEl.querySelector('.msg .strong').textContent = 'Added';
    toastEl.classList.add('show');
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => toastEl.classList.remove('show'), 1400);
  }

  function renderCategories() {
    categoriesEl.innerHTML = '';
    categories.forEach((cat) => {
      const chip = document.createElement('div');
      chip.className = 'chip' + (cat === activeCategory ? ' active' : '');
      chip.textContent = cat;
      chip.setAttribute('role', 'button');
      chip.tabIndex = 0;
      chip.addEventListener('click', () => {
        activeCategory = cat;
        renderCategories();
        renderBooks();
      });
      chip.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          chip.click();
        }
      });
      categoriesEl.appendChild(chip);
    });
  }

  function renderBooks() {
    const q = (searchInput.value || '').trim().toLowerCase();

    const filtered = books.filter((b) => {
      const matchesCategory = activeCategory === 'All' || b.category === activeCategory;
      const matchesQuery = !q || [b.title, b.author, b.category].some(x => x.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });

    cardsGrid.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'small-card';
      empty.style.gridColumn = '1 / -1';
      empty.innerHTML = '<h3>No results</h3><div class="sub">Try a different search or category.</div>';
      cardsGrid.appendChild(empty);
      return;
    }

    filtered.forEach((b) => cardsGrid.appendChild(makeBookCard(b)));
  }

  function init() {
    if (cartCountEl) cartCountEl.textContent = cartCount;

    // Ensure we show any added products
    books = loadBooks();
    categories = getCategoriesFromBooks(books);

    searchInput?.addEventListener('input', () => renderBooks());

    renderCategories();
    renderBooks();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

