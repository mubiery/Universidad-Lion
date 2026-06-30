const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || __dirname;
const DATA_FILE = path.join(DATA_DIR, 'respuestas.json');

// Cambia aqui la respuesta correcta esperada.
const RESPUESTA_CORRECTA_1 = (process.env.RESPUESTA_CORRECTA_1 || 'contabilidad').trim().toLowerCase();
const RESPUESTA_CORRECTA_2 = (process.env.RESPUESTA_CORRECTA_2 || 'grupo a').trim().toLowerCase();

app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]', 'utf8');
}

function readAnswers() {
  ensureDataFile();
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function writeAnswers(answers) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(answers, null, 2), 'utf8');
}

function normalize(value) {
  return String(value || '').trim().toLowerCase();
}

app.post('/api/respuestas', (req, res) => {
  const respuesta1 = String(req.body.respuesta1 || '').trim();
  const respuesta2 = String(req.body.respuesta2 || '').trim();

  if (!respuesta1 || !respuesta2) {
    return res.status(400).json({ ok: false, message: 'Completa las dos respuestas.' });
  }

  const correcta1 = normalize(respuesta1) === RESPUESTA_CORRECTA_1;
  const correcta2 = normalize(respuesta2) === RESPUESTA_CORRECTA_2;

  const record = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    fecha: new Date().toISOString(),
    respuesta1,
    respuesta2,
    correcta1,
    correcta2,
    resultado: correcta1 && correcta2 ? 'Correcta' : 'Incorrecta',
    ip: req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket.remoteAddress || '',
    navegador: req.headers['user-agent'] || ''
  };

  const answers = readAnswers();
  answers.push(record);
  writeAnswers(answers);

  res.json({ ok: true, message: 'Respuestas enviadas correctamente.' });
});

app.post('/api/admin/login', (req, res) => {
  const user = String(req.body.user || '');
  const pass = String(req.body.pass || '');
  if (user === 'admin' && pass === 'admin') {
    return res.json({ ok: true });
  }
  res.status(401).json({ ok: false, message: 'Acceso no autorizado.' });
});

app.get('/api/respuestas', (req, res) => {
  const auth = req.headers.authorization || '';
  if (auth !== 'Bearer admin') {
    return res.status(401).json({ ok: false, message: 'No autorizado.' });
  }
  res.json(readAnswers());
});

app.delete('/api/respuestas', (req, res) => {
  const auth = req.headers.authorization || '';
  if (auth !== 'Bearer admin') {
    return res.status(401).json({ ok: false, message: 'No autorizado.' });
  }
  writeAnswers([]);
  res.json({ ok: true });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor activo en puerto ${PORT}`);
});
