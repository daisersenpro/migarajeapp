import { supabase } from './supabase.js';
import { renderHome } from './pages/home.js';
import { renderAuth } from './pages/auth.js';
import { renderAdmin } from './pages/admin.js';
import { renderCatalog } from './pages/catalog.js';

let currentUser = null;
let isAdmin = false;

async function checkAuth() {
  const { data: { user } } = await supabase.auth.getUser();
  currentUser = user;

  if (currentUser) {
    const { data } = await supabase
      .from('admin_users')
      .select('id')
      .eq('id', currentUser.id)
      .maybeSingle();
    isAdmin = !!data;
  }

  await router();
}

async function router() {
  const path = window.location.hash.slice(1) || '/';
  const app = document.getElementById('app');

  if (path === '/' || path === '') {
    renderHome();
  } else if (path === '/catalog') {
    renderCatalog();
  } else if (path === '/login') {
    if (currentUser) {
      window.location.hash = isAdmin ? '/admin' : '/';
    } else {
      renderAuth();
    }
  } else if (path === '/admin') {
    if (isAdmin) {
      renderAdmin();
    } else {
      window.location.hash = '/login';
    }
  } else {
    window.location.hash = '/';
  }
}

window.addEventListener('hashchange', checkAuth);

// Initialize auth state listener
supabase.auth.onAuthStateChange((event, session) => {
  (() => {
    checkAuth();
  })();
});

// Start app
checkAuth();
