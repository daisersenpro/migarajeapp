import { supabase } from '../supabase.js';

export async function renderAuth() {
  const app = document.getElementById('app');

  app.innerHTML = `
    <div class="auth-container">
      <div class="auth-card">
        <h2 class="text-center mb-4">
          <i class="bi bi-box-arrow-in-right" style="color: #2563eb;"></i> Acceso Admin
        </h2>

        <form id="loginForm">
          <div class="mb-3">
            <label class="form-label">Email</label>
            <input type="email" class="form-control" id="email" required>
          </div>
          <div class="mb-3">
            <label class="form-label">Contraseña</label>
            <input type="password" class="form-control" id="password" required>
          </div>
          <button type="submit" class="btn btn-primary w-100">Ingresar</button>
        </form>

        <hr>

        <p class="text-center text-muted small mb-0">
          <a href="#/" style="color: #2563eb; text-decoration: none;">← Volver al inicio</a>
        </p>
      </div>
    </div>
  `;

  document.getElementById('loginForm').addEventListener('submit', handleLogin);
}

async function handleLogin(e) {
  e.preventDefault();

  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const btn = e.target.querySelector('button');

  btn.disabled = true;
  btn.innerHTML = '<span class="loading" style="margin-right: 10px;"></span>Ingresando...';

  try {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    window.location.hash = '/admin';
  } catch (error) {
    alert('Error: ' + error.message);
    btn.disabled = false;
    btn.innerHTML = 'Ingresar';
  }
}
