// ACTIVIDAD U4C3 - NODE.JS + EXPO FETCH 
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { Database } from 'bun:sqlite'

const app = new Hono()
app.use('/*', cors())

// Abre la base de datos
const db = new Database('./base.sqlite3')
db.run(`CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    todo TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
)`)


// DEVOLVER LISTA DE TAREAS EN JSON CON SELECT: 
app.get('/lista_tareas_json', (c) => {
    try {
        const todos = db.query("SELECT * FROM todos ORDER BY created_at DESC").all();
        console.log(`LOG: *GET --> /lista_tareas_json consultado. Se enviaron ${todos.length} tareas.`);
        return c.json(todos, 200)
    } catch (err) {
        console.error("Error en Base de Datos", err);
        return c.json({ error: err.message }, 500)
    }
})

// ESTADO SERVIDOR
app.get('/', (c) => {
    return c.json({ status: 'ok', message:'Servidor de JP está Activo' })
})

app.post('/login', async (c) => {
    return c.json({ status: 'ok' })
})

// LISTAR TAREAS
app.get('/lista_todos', (c) => {
    try {
        const todos = db.query("SELECT * FROM todos").all()
        return c.json(todos)
    } catch (err) {
        return c.json({ error: err.message }, 500)
    }
})

// AGREGAR TAREAS
app.post('/agrega_todo', async (c) => {
    let body
    try {
        body = await c.req.json()
    } catch {
        return c.json({ error: '¡CUIDADO!: Falta información para completar este proceso o JSON no válido' }, 400)
    }

    const { todo } = body

    if (!todo) {
        return c.json({ error: 'Falta información necesaria' }, 400)
    }

    try {
        const stmt = db.prepare('INSERT INTO todos (todo) VALUES (?)')
        const result = stmt.run(todo)

        // Para mostrar los logs
        console.log(`¡Éxito! (201) - Se guardó una nueva actividad: "${todo}" con ID: ${result.lastInsertRowid}`);

        return c.json({ id: Number(result.lastInsertRowid), message: '¡El insert fue exitoso! - Operación Finalizada' }, 201)
    } catch (err) {
        return c.json({ error: err.message }, 500)
    }
})

export { app, db }

export default {
    port: process.env.PORT || 3000,
    fetch: app.fetch,
}
