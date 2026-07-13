(() => {
  const $ = (sel) => document.querySelector(sel);

  const storageUsersKey = 'saleBooks.shop.users';
  const storageSessionKey = 'saleBooks.shop.session';

  function readUsers() {
    try {
      const raw = localStorage.getItem(storageUsersKey);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function writeUsers(users) {
    localStorage.setItem(storageUsersKey, JSON.stringify(users));
  }

  function setSession(email) {
    localStorage.setItem(storageSessionKey, JSON.stringify({ email, at: Date.now() }));
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(storageSessionKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.email) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function showError(el, msg) {
    el.textContent = msg;
    el.style.display = 'block';
  }

  const loginForm = $('#loginForm');
  const registerForm = $('#registerForm');
  const loginError = $('#loginError');

  // If already logged in, redirect
  const sess = getSession();
  if (sess?.email) {
    window.location.href = 'index.html';
    return;
  }

  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    loginError.style.display = 'none';

    const fd = new FormData(e.target);
    const email = String(fd.get('email') || '').trim().toLowerCase();
    const password = String(fd.get('password') || '');

    const users = readUsers();
    if (!users[email]) {
      showError(loginError, 'No account found. Please create one first.');
      return;
    }
    if (users[email].password !== password) {
      showError(loginError, 'Incorrect password.');
      return;
    }

    setSession(email);
    window.location.href = 'index.html';
  });

  registerForm?.addEventListener('submit', (e) => {
    e.preventDefault();

    const fd = new FormData(e.target);
    const email = String(fd.get('email') || '').trim().toLowerCase();
    const password = String(fd.get('password') || '');
    const name = String(fd.get('name') || '').trim();

    if (!email || !password || !name) return;

    const users = readUsers();
    if (users[email]) {
      // Already exists: just login
      setSession(email);
      window.location.href = 'index.html';
      return;
    }

    users[email] = { email, password, name };
    writeUsers(users);

    setSession(email);
    window.location.href = 'index.html';
  });
})();

