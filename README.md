# App de tareas

Aplicación de gestión de tareas con una API en Node.js y Express, y los datos guardados en SQLite.

<p align="center">
  <img src="capturas/app.png" alt="Lista de tareas con filtros" width="375">
</p>

## Funcionalidades

* Crear, completar y eliminar tareas
* Filtrar por pendientes o completadas
* Guardado en base de datos local
* Diseño adaptado a móvil

## Tecnologías

Node.js, Express, SQLite, HTML, CSS y JavaScript.

## Cómo ejecutarlo

Necesitas Node.js 20.17 o superior.

```
git clone https://github.com/paul-devcode/tareas-app.git
cd tareas-app
npm install
npm start
```

Abre `http://localhost:3000`.

## API

| Método | Ruta | Qué hace | Respuestas |
|---|---|---|---|
| GET | `/tareas` | Devuelve todas las tareas | 200 |
| POST | `/tareas` | Crea una tarea con `{ "texto": "..." }` | 201, 400 |
| PUT | `/tareas/:id` | Marca una tarea como completada | 200, 400, 404 |
| DELETE | `/tareas/:id` | Elimina una tarea | 200, 400, 404 |

## Sobre el proyecto

Lo desarrollé como práctica de backend, para entender cómo crear una API con Express y conectarla a una base de datos SQLite. Después lo revisé para validar los datos en el servidor y mostrar el texto de las tareas sin interpretarlo como HTML.

## Posibles mejoras

* Editar tareas y desmarcar las completadas
* Tests automáticos de la API
* Desplegar la aplicación
