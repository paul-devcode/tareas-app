const path = require('path');
const express = require('express');
const sqlite3 = require('sqlite3');

const PUERTO = process.env.PORT || 3000;
const MAX_TEXTO = 200;

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Base de datos
const db = new sqlite3.Database(path.join(__dirname, 'tareas.db'));

db.run(`
  CREATE TABLE IF NOT EXISTS tareas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    texto TEXT,
    completada INTEGER
  )
`);

// El detalle del error se queda en el servidor
function errorServidor(res, err) {
  console.error(err.message);
  res.status(500).json({ error: 'Error interno del servidor' });
}

// Comprueba que el id de la ruta es un número entero positivo
app.param('id', (req, res, next, id) => {
  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({ error: 'El id no es válido' });
  }
  next();
});

// POST - crear tarea
app.post('/tareas', (req, res) => {
  const recibido = req.body?.texto;
  const texto = typeof recibido === 'string' ? recibido.trim() : '';

  if (!texto || texto.length > MAX_TEXTO) {
    return res.status(400).json({ error: `La tarea debe tener entre 1 y ${MAX_TEXTO} caracteres` });
  }

  db.run(
    'INSERT INTO tareas (texto, completada) VALUES (?, ?)',
    [texto, 0],
    function (err) {
      if (err) return errorServidor(res, err);

      res.status(201).json({ id: this.lastID, texto, completada: false });
    }
  );
});

// GET - obtener tareas
app.get('/tareas', (req, res) => {
  db.all('SELECT * FROM tareas', [], (err, filas) => {
    if (err) return errorServidor(res, err);

    // SQLite guarda 0 y 1; la API devuelve true o false
    res.json(filas.map((t) => ({ ...t, completada: Boolean(t.completada) })));
  });
});

// PUT - completar tarea
app.put('/tareas/:id', (req, res) => {
  db.run('UPDATE tareas SET completada = 1 WHERE id = ?', [req.params.id], function (err) {
    if (err) return errorServidor(res, err);
    if (this.changes === 0) return res.status(404).json({ error: 'La tarea no existe' });

    res.json({ mensaje: 'Tarea completada' });
  });
});

// DELETE - borrar tarea
app.delete('/tareas/:id', (req, res) => {
  db.run('DELETE FROM tareas WHERE id = ?', [req.params.id], function (err) {
    if (err) return errorServidor(res, err);
    if (this.changes === 0) return res.status(404).json({ error: 'La tarea no existe' });

    res.json({ mensaje: 'Tarea eliminada' });
  });
});

// Peticiones con un JSON mal formado
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El JSON no es válido' });
  }
  errorServidor(res, err);
});

// Arrancar servidor
app.listen(PUERTO, () => {
  console.log(`Servidor en http://localhost:${PUERTO}`);
});
