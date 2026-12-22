const API_URL = '/tareas';

const formulario = document.getElementById('formTarea');
const input = document.getElementById('inputTarea');
const lista = document.getElementById('listaTareas');
const vacio = document.getElementById('vacio');
const aviso = document.getElementById('aviso');
const botonesFiltro = document.querySelectorAll('[data-filtro]');

const filtros = {
  todas: () => true,
  pendientes: (t) => !t.completada,
  completadas: (t) => t.completada
};

let tareas = [];
let filtroActual = 'todas';

async function pedir(ruta, opciones) {
  const res = await fetch(ruta, opciones);
  const datos = await res.json();
  if (!res.ok) throw new Error(datos.error);
  return datos;
}

// Hace un cambio en la API y vuelve a cargar la lista. Devuelve si ha ido bien.
async function actualizar(cambio) {
  try {
    if (cambio) await cambio();
    tareas = await pedir(API_URL);
    aviso.hidden = true;
    pintarTareas();
    return true;
  } catch (error) {
    aviso.textContent = error instanceof TypeError ? 'No se puede conectar con el servidor.' : error.message;
    aviso.hidden = false;
    return false;
  }
}

function crearBoton(simbolo, etiqueta, accion) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.textContent = simbolo;
  boton.setAttribute('aria-label', etiqueta);
  boton.addEventListener('click', accion);
  return boton;
}

function pintarTareas() {
  const visibles = tareas.filter(filtros[filtroActual]);

  lista.replaceChildren(...visibles.map((t) => {
    const li = document.createElement('li');
    li.classList.toggle('completada', t.completada);

    // textContent muestra el texto tal cual, sin interpretarlo como HTML
    const texto = document.createElement('span');
    texto.textContent = t.texto;

    const acciones = document.createElement('div');
    acciones.className = 'acciones';
    if (!t.completada) {
      acciones.append(crearBoton('✔️', `Completar: ${t.texto}`, () => completarTarea(t.id)));
    }
    acciones.append(crearBoton('❌', `Borrar: ${t.texto}`, () => borrarTarea(t.id)));

    li.append(texto, acciones);
    return li;
  }));

  vacio.hidden = visibles.length > 0;
}

function completarTarea(id) {
  return actualizar(() => pedir(`${API_URL}/${id}`, { method: 'PUT' }));
}

function borrarTarea(id) {
  return actualizar(() => pedir(`${API_URL}/${id}`, { method: 'DELETE' }));
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const creada = await actualizar(() => pedir(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texto: input.value })
  }));

  if (creada) input.value = '';
});

botonesFiltro.forEach((boton) => {
  boton.addEventListener('click', () => {
    filtroActual = boton.dataset.filtro;
    botonesFiltro.forEach((b) => b.setAttribute('aria-pressed', String(b === boton)));
    pintarTareas();
  });
});

actualizar();
