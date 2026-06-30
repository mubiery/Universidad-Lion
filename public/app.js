const formScreen = document.getElementById('formScreen');
const adminLoginScreen = document.getElementById('adminLoginScreen');
const adminScreen = document.getElementById('adminScreen');
const message = document.getElementById('message');
const adminLoginMessage = document.getElementById('adminLoginMessage');
const answersTable = document.getElementById('answersTable');

function show(screen) {
  formScreen.classList.add('hidden');
  adminLoginScreen.classList.add('hidden');
  adminScreen.classList.add('hidden');
  screen.classList.remove('hidden');
}

function setMsg(el, text, ok = true) {
  el.textContent = text;
  el.className = 'message ' + (ok ? 'ok' : 'bad');
}

document.getElementById('answerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const respuesta1 = document.getElementById('respuesta1').value;
  const respuesta2 = document.getElementById('respuesta2').value;

  try {
    const res = await fetch('/api/respuestas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ respuesta1, respuesta2 })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al enviar.');
    setMsg(message, data.message, true);
    e.target.reset();
  } catch (err) {
    setMsg(message, err.message, false);
  }
});

function openAdminLogin() { show(adminLoginScreen); }
document.getElementById('adminLink').addEventListener('click', openAdminLogin);
document.getElementById('adminLink2').addEventListener('click', openAdminLogin);
document.getElementById('backToForm').addEventListener('click', () => show(formScreen));
document.getElementById('backBtn').addEventListener('click', () => show(formScreen));

document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const user = document.getElementById('adminUser').value;
  const pass = document.getElementById('adminPass').value;
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user, pass })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'No autorizado.');
    show(adminScreen);
    loadAnswers();
  } catch (err) {
    setMsg(adminLoginMessage, err.message, false);
  }
});

async function loadAnswers() {
  answersTable.innerHTML = '<tr><td colspan="6">Cargando...</td></tr>';
  try {
    const res = await fetch('/api/respuestas', { headers: { Authorization: 'Bearer admin' } });
    const rows = await res.json();
    if (!res.ok) throw new Error(rows.message || 'No se pudieron cargar los registros.');
    if (!rows.length) {
      answersTable.innerHTML = '<tr><td colspan="6">No hay respuestas todavía.</td></tr>';
      return;
    }
    answersTable.innerHTML = rows.slice().reverse().map(r => `
      <tr>
        <td>${new Date(r.fecha).toLocaleString()}</td>
        <td>${escapeHtml(r.respuesta1)}<br><span class="${r.correcta1 ? 'good' : 'wrong'}">${r.correcta1 ? 'Correcta' : 'Incorrecta'}</span></td>
        <td>${escapeHtml(r.respuesta2)}<br><span class="${r.correcta2 ? 'good' : 'wrong'}">${r.correcta2 ? 'Correcta' : 'Incorrecta'}</span></td>
        <td><span class="${r.resultado === 'Correcta' ? 'good' : 'wrong'}">${r.resultado}</span></td>
        <td>${escapeHtml(r.ip || '')}</td>
        <td>${escapeHtml(r.navegador || '')}</td>
      </tr>
    `).join('');
  } catch (err) {
    answersTable.innerHTML = `<tr><td colspan="6">${escapeHtml(err.message)}</td></tr>`;
  }
}

document.getElementById('refreshBtn').addEventListener('click', loadAnswers);
document.getElementById('clearBtn').addEventListener('click', async () => {
  if (!confirm('¿Borrar todas las respuestas?')) return;
  await fetch('/api/respuestas', { method: 'DELETE', headers: { Authorization: 'Bearer admin' } });
  loadAnswers();
});

function escapeHtml(text) {
  return String(text).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
}
