(() => {
  const $ = (sel) => document.querySelector(sel);

  const loginLink = $('#loginLink');
  const logoutBtn = $('#logoutBtn');

  function getSession() {
    try {
      const raw = localStorage.getItem('saleBooks.shop.session');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed?.email) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function setLoggedInUI(isLoggedIn) {
    if (!loginLink || !logoutBtn) return;
    loginLink.style.display = isLoggedIn ? 'none' : '';
    logoutBtn.style.display = isLoggedIn ? '' : 'none';
  }

  const sess = getSession();
  setLoggedInUI(!!sess);

  logoutBtn?.addEventListener('click', () => {
    localStorage.removeItem('saleBooks.shop.session');
    window.location.href = 'login.html';
  });

  // If user is logged in, keep them on the shop page
  if (sess?.email && document.location.pathname.endsWith('login.html')) {
    window.location.href = 'index.html';
  }
})();

