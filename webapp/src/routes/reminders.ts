import { Hono } from 'hono';
import type { Bindings, Reminder } from '../types';
import { AIService } from '../services/ai';

const reminders = new Hono<{ Bindings: Bindings }>();

// GET /api/reminders - Récupérer toutes les relances
reminders.get('/', async (c) => {
  const { status } = c.req.query();
  
  let query = `
    SELECT 
      r.*,
      t.title as task_title,
      u.name as owner_name
    FROM reminders r
    LEFT JOIN tasks t ON r.task_id = t.id
    LEFT JOIN users u ON t.owner_id = u.id
    WHERE 1=1
  `;
  
  const params: string[] = [];
  
  if (status) {
    query += ' AND r.status = ?';
    params.push(status);
  }
  
  query += ' ORDER BY r.created_at DESC';
  
  const { results } = await c.env.DB.prepare(query)
    .bind(...params)
    .all<Reminder>();
  
  return c.json(results);
});

// GET /api/reminders/pending-tasks - Récupérer les tâches nécessitant une relance
reminders.get('/pending-tasks', async (c) => {
  // Tâches en retard ou qui ont une deadline proche et pas de relance récente
  const { results } = await c.env.DB.prepare(`
    SELECT 
      t.*,
      u.name as owner_name,
      u.email as owner_email,
      tm.name as team_name,
      (SELECT COUNT(*) FROM reminders r WHERE r.task_id = t.id AND r.status = 'sent' 
       AND r.sent_at > datetime('now', '-7 days')) as recent_reminders_count
    FROM tasks t
    LEFT JOIN users u ON t.owner_id = u.id
    LEFT JOIN teams tm ON u.team_id = tm.id
    WHERE t.status IN ('pending', 'in_progress', 'overdue')
    AND (
      t.status = 'overdue' 
      OR (t.deadline IS NOT NULL AND datetime(t.deadline) < datetime('now', '+2 days'))
    )
    ORDER BY t.deadline ASC, t.priority DESC
  `).all();
  
  return c.json(results);
});

// POST /api/reminders/generate - Générer une relance pour une tâche
reminders.post('/generate', async (c) => {
  const body = await c.req.json();
  const { task_id } = body;
  
  if (!task_id) {
    return c.json({ error: 'task_id is required' }, 400);
  }
  
  // Récupérer les informations de la tâche
  const { results: taskResults } = await c.env.DB.prepare(`
    SELECT 
      t.*,
      u.name as owner_name,
      u.email as owner_email
    FROM tasks t
    LEFT JOIN users u ON t.owner_id = u.id
    WHERE t.id = ?
  `).bind(task_id).all();
  
  if (taskResults.length === 0) {
    return c.json({ error: 'Task not found' }, 404);
  }
  
  const task = taskResults[0] as any;
  
  try {
    // Générer le message de relance avec l'IA (peut être null en dev local)
    const aiService = new AIService(c.env.AI || null);
    const reminderText = await aiService.generateReminder({
      title: task.title,
      description: task.description,
      deadline: task.deadline,
      owner_name: task.owner_name
    });
    
    // Créer la relance dans la base de données
    const result = await c.env.DB.prepare(`
      INSERT INTO reminders (task_id, text, status)
      VALUES (?, ?, 'pending')
    `).bind(task_id, reminderText).run();
    
    const reminderId = result.meta.last_row_id;
    
    // Récupérer la relance créée
    const { results } = await c.env.DB.prepare(`
      SELECT 
        r.*,
        t.title as task_title,
        u.name as owner_name
      FROM reminders r
      LEFT JOIN tasks t ON r.task_id = t.id
      LEFT JOIN users u ON t.owner_id = u.id
      WHERE r.id = ?
    `).bind(reminderId).all<Reminder>();
    
    return c.json(results[0], 201);
  } catch (error) {
    console.error('Error generating reminder:', error);
    return c.json({ 
      error: 'Failed to generate reminder',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

// POST /api/reminders/:id/send - Marquer une relance comme envoyée
reminders.post('/:id/send', async (c) => {
  const id = c.req.param('id');
  
  const result = await c.env.DB.prepare(`
    UPDATE reminders 
    SET status = 'sent', sent_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(id).run();
  
  if (result.meta.changes === 0) {
    return c.json({ error: 'Reminder not found' }, 404);
  }
  
  // Récupérer la relance mise à jour
  const { results } = await c.env.DB.prepare(`
    SELECT 
      r.*,
      t.title as task_title,
      u.name as owner_name
    FROM reminders r
    LEFT JOIN tasks t ON r.task_id = t.id
    LEFT JOIN users u ON t.owner_id = u.id
    WHERE r.id = ?
  `).bind(id).all<Reminder>();
  
  return c.json(results[0]);
});

// DELETE /api/reminders/:id - Supprimer une relance
reminders.delete('/:id', async (c) => {
  const id = c.req.param('id');
  
  const result = await c.env.DB.prepare('DELETE FROM reminders WHERE id = ?')
    .bind(id)
    .run();
  
  if (result.meta.changes === 0) {
    return c.json({ error: 'Reminder not found' }, 404);
  }
  
  return c.json({ message: 'Reminder deleted successfully' });
});

export default reminders;
