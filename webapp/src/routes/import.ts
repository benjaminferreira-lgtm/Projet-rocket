import { Hono } from 'hono';
import type { Bindings } from '../types';
import { AIService } from '../services/ai';

const importRoute = new Hono<{ Bindings: Bindings }>();

// POST /api/import - Analyser un texte et extraire les tâches
importRoute.post('/', async (c) => {
  const body = await c.req.json();
  const { text } = body;
  
  if (!text || text.trim().length === 0) {
    return c.json({ error: 'Text is required' }, 400);
  }
  
  try {
    // Utiliser le service IA pour analyser le texte (peut être null en dev local)
    const aiService = new AIService(c.env.AI || null);
    const analysisResult = await aiService.analyzeText(text);
    
    // Récupérer tous les utilisateurs pour le matching
    const { results: users } = await c.env.DB.prepare(`
      SELECT id, name, email FROM users
    `).all<{ id: number; name: string; email: string }>();
    
    // Mapper les tâches extraites avec les utilisateurs existants
    const tasksToCreate = analysisResult.tasks.map(task => {
      let ownerId = null;
      
      // Essayer de trouver l'utilisateur correspondant
      if (task.owner) {
        const lowerOwner = task.owner.toLowerCase();
        const matchedUser = users.find(u => 
          u.name.toLowerCase().includes(lowerOwner) ||
          lowerOwner.includes(u.name.toLowerCase()) ||
          u.email.toLowerCase().includes(lowerOwner)
        );
        
        if (matchedUser) {
          ownerId = matchedUser.id;
        }
      }
      
      return {
        ...task,
        owner_id: ownerId,
        source_text: text
      };
    });
    
    return c.json({
      extracted_tasks: tasksToCreate,
      count: tasksToCreate.length,
      source_text: text
    });
  } catch (error) {
    console.error('Error during import:', error);
    return c.json({ 
      error: 'Failed to analyze text',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

// POST /api/import/confirm - Confirmer et créer les tâches extraites
importRoute.post('/confirm', async (c) => {
  const body = await c.req.json();
  const { tasks } = body;
  
  if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
    return c.json({ error: 'Tasks array is required' }, 400);
  }
  
  try {
    const createdTasks = [];
    
    for (const task of tasks) {
      const result = await c.env.DB.prepare(`
        INSERT INTO tasks (title, description, source_text, deadline, category, owner_id, status, priority)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        task.title,
        task.description || null,
        task.source_text || null,
        task.deadline || null,
        task.category || 'Autre',
        task.owner_id || null,
        'pending',
        task.priority || 'medium'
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
      `).bind(taskId).all();
      
      if (results.length > 0) {
        createdTasks.push(results[0]);
      }
    }
    
    return c.json({
      message: `${createdTasks.length} task(s) created successfully`,
      tasks: createdTasks
    }, 201);
  } catch (error) {
    console.error('Error creating tasks:', error);
    return c.json({ 
      error: 'Failed to create tasks',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

export default importRoute;
