import { Hono } from 'hono';
import type { Bindings, Task } from '../types';

const tasks = new Hono<{ Bindings: Bindings }>();

// GET /api/tasks - Récupérer toutes les tâches avec filtres
tasks.get('/', async (c) => {
  const { status, category, owner_id, team_id } = c.req.query();
  
  let query = `
    SELECT 
      t.*,
      u.name as owner_name,
      u.email as owner_email,
      tm.name as team_name
    FROM tasks t
    LEFT JOIN users u ON t.owner_id = u.id
    LEFT JOIN teams tm ON u.team_id = tm.id
    WHERE 1=1
  `;
  
  const params: (string | number)[] = [];
  
  if (status) {
    query += ' AND t.status = ?';
    params.push(status);
  }
  
  if (category) {
    query += ' AND t.category = ?';
    params.push(category);
  }
  
  if (owner_id) {
    query += ' AND t.owner_id = ?';
    params.push(parseInt(owner_id));
  }
  
  if (team_id) {
    query += ' AND u.team_id = ?';
    params.push(parseInt(team_id));
  }
  
  query += ' ORDER BY t.priority DESC, t.deadline ASC';
  
  const { results } = await c.env.DB.prepare(query)
    .bind(...params)
    .all<Task>();
  
  return c.json(results);
});

// GET /api/tasks/:id - Récupérer une tâche spécifique
tasks.get('/:id', async (c) => {
  const id = c.req.param('id');
  
  const { results } = await c.env.DB.prepare(`
    SELECT 
      t.*,
      u.name as owner_name,
      u.email as owner_email,
      tm.name as team_name
    FROM tasks t
    LEFT JOIN users u ON t.owner_id = u.id
    LEFT JOIN teams tm ON u.team_id = tm.id
    WHERE t.id = ?
  `).bind(id).all<Task>();
  
  if (results.length === 0) {
    return c.json({ error: 'Task not found' }, 404);
  }
  
  return c.json(results[0]);
});

// POST /api/tasks - Créer une nouvelle tâche
tasks.post('/', async (c) => {
  const body = await c.req.json();
  const { title, description, source_text, deadline, category, owner_id, status, priority } = body;
  
  if (!title) {
    return c.json({ error: 'Title is required' }, 400);
  }
  
  const result = await c.env.DB.prepare(`
    INSERT INTO tasks (title, description, source_text, deadline, category, owner_id, status, priority)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    title,
    description || null,
    source_text || null,
    deadline || null,
    category || 'Autre',
    owner_id || null,
    status || 'pending',
    priority || 'medium'
  ).run();
  
  const taskId = result.meta.last_row_id;
  
  // Récupérer la tâche créée avec les informations complètes
  const { results } = await c.env.DB.prepare(`
    SELECT 
      t.*,
      u.name as owner_name,
      u.email as owner_email,
      tm.name as team_name
    FROM tasks t
    LEFT JOIN users u ON t.owner_id = u.id
    LEFT JOIN teams tm ON u.team_id = tm.id
    WHERE t.id = ?
  `).bind(taskId).all<Task>();
  
  return c.json(results[0], 201);
});

// PUT /api/tasks/:id - Mettre à jour une tâche
tasks.put('/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json();
  const { title, description, deadline, category, owner_id, status, priority } = body;
  
  // Vérifier si la tâche existe
  const { results: existing } = await c.env.DB.prepare('SELECT id FROM tasks WHERE id = ?')
    .bind(id)
    .all();
  
  if (existing.length === 0) {
    return c.json({ error: 'Task not found' }, 404);
  }
  
  await c.env.DB.prepare(`
    UPDATE tasks 
    SET title = ?, 
        description = ?, 
        deadline = ?, 
        category = ?, 
        owner_id = ?, 
        status = ?, 
        priority = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(
    title,
    description,
    deadline,
    category,
    owner_id,
    status,
    priority,
    id
  ).run();
  
  // Récupérer la tâche mise à jour
  const { results } = await c.env.DB.prepare(`
    SELECT 
      t.*,
      u.name as owner_name,
      u.email as owner_email,
      tm.name as team_name
    FROM tasks t
    LEFT JOIN users u ON t.owner_id = u.id
    LEFT JOIN teams tm ON u.team_id = tm.id
    WHERE t.id = ?
  `).bind(id).all<Task>();
  
  return c.json(results[0]);
});

// DELETE /api/tasks/:id - Supprimer une tâche
tasks.delete('/:id', async (c) => {
  const id = c.req.param('id');
  
  const result = await c.env.DB.prepare('DELETE FROM tasks WHERE id = ?')
    .bind(id)
    .run();
  
  if (result.meta.changes === 0) {
    return c.json({ error: 'Task not found' }, 404);
  }
  
  return c.json({ message: 'Task deleted successfully' });
});

// GET /api/tasks/stats/dashboard - Récupérer les statistiques du dashboard
tasks.get('/stats/dashboard', async (c) => {
  // Total des tâches
  const { results: totalResults } = await c.env.DB.prepare(
    'SELECT COUNT(*) as count FROM tasks'
  ).all<{ count: number }>();
  
  // Tâches par statut
  const { results: statusResults } = await c.env.DB.prepare(`
    SELECT status, COUNT(*) as count FROM tasks GROUP BY status
  `).all<{ status: string; count: number }>();
  
  // Tâches par catégorie
  const { results: categoryResults } = await c.env.DB.prepare(`
    SELECT category, COUNT(*) as count FROM tasks GROUP BY category
  `).all<{ category: string; count: number }>();
  
  // Tâches récentes
  const { results: recentTasks } = await c.env.DB.prepare(`
    SELECT 
      t.*,
      u.name as owner_name,
      u.email as owner_email,
      tm.name as team_name
    FROM tasks t
    LEFT JOIN users u ON t.owner_id = u.id
    LEFT JOIN teams tm ON u.team_id = tm.id
    ORDER BY t.created_at DESC
    LIMIT 10
  `).all<Task>();
  
  const stats = {
    total_tasks: totalResults[0]?.count || 0,
    pending_tasks: statusResults.find(s => s.status === 'pending')?.count || 0,
    in_progress_tasks: statusResults.find(s => s.status === 'in_progress')?.count || 0,
    completed_tasks: statusResults.find(s => s.status === 'completed')?.count || 0,
    overdue_tasks: statusResults.find(s => s.status === 'overdue')?.count || 0,
    tasks_by_category: {
      Dev: categoryResults.find(c => c.category === 'Dev')?.count || 0,
      SEO: categoryResults.find(c => c.category === 'SEO')?.count || 0,
      Marketing: categoryResults.find(c => c.category === 'Marketing')?.count || 0,
      Autre: categoryResults.find(c => c.category === 'Autre')?.count || 0,
    },
    recent_tasks: recentTasks,
  };
  
  return c.json(stats);
});

export default tasks;
