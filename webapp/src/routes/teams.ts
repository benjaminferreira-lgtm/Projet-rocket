import { Hono } from 'hono';
import type { Bindings, Team, User } from '../types';

const teams = new Hono<{ Bindings: Bindings }>();

// GET /api/teams - Récupérer toutes les équipes
teams.get('/', async (c) => {
  const { results } = await c.env.DB.prepare(`
    SELECT 
      t.*,
      COUNT(u.id) as member_count
    FROM teams t
    LEFT JOIN users u ON t.id = u.team_id
    GROUP BY t.id
    ORDER BY t.name
  `).all<Team>();
  
  return c.json(results);
});

// GET /api/teams/:id - Récupérer une équipe spécifique
teams.get('/:id', async (c) => {
  const id = c.req.param('id');
  
  const { results } = await c.env.DB.prepare(`
    SELECT 
      t.*,
      COUNT(u.id) as member_count
    FROM teams t
    LEFT JOIN users u ON t.id = u.team_id
    WHERE t.id = ?
    GROUP BY t.id
  `).bind(id).all<Team>();
  
  if (results.length === 0) {
    return c.json({ error: 'Team not found' }, 404);
  }
  
  return c.json(results[0]);
});

// GET /api/teams/:id/members - Récupérer les membres d'une équipe
teams.get('/:id/members', async (c) => {
  const id = c.req.param('id');
  
  const { results } = await c.env.DB.prepare(`
    SELECT 
      u.*,
      t.name as team_name
    FROM users u
    LEFT JOIN teams t ON u.team_id = t.id
    WHERE u.team_id = ?
    ORDER BY u.name
  `).bind(id).all<User>();
  
  return c.json(results);
});

// GET /api/teams/:id/tasks - Récupérer les tâches d'une équipe
teams.get('/:id/tasks', async (c) => {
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
    WHERE u.team_id = ?
    ORDER BY t.priority DESC, t.deadline ASC
  `).bind(id).all();
  
  return c.json(results);
});

// POST /api/teams - Créer une nouvelle équipe
teams.post('/', async (c) => {
  const body = await c.req.json();
  const { name } = body;
  
  if (!name) {
    return c.json({ error: 'Name is required' }, 400);
  }
  
  try {
    const result = await c.env.DB.prepare(`
      INSERT INTO teams (name) VALUES (?)
    `).bind(name).run();
    
    const teamId = result.meta.last_row_id;
    
    const { results } = await c.env.DB.prepare(`
      SELECT * FROM teams WHERE id = ?
    `).bind(teamId).all<Team>();
    
    return c.json(results[0], 201);
  } catch (error) {
    return c.json({ error: 'Team name already exists' }, 409);
  }
});

// GET /api/users - Récupérer tous les utilisateurs
teams.get('/users/all', async (c) => {
  const { results } = await c.env.DB.prepare(`
    SELECT 
      u.*,
      t.name as team_name
    FROM users u
    LEFT JOIN teams t ON u.team_id = t.id
    ORDER BY u.name
  `).all<User>();
  
  return c.json(results);
});

// GET /api/users/:id - Récupérer un utilisateur spécifique
teams.get('/users/:id', async (c) => {
  const id = c.req.param('id');
  
  const { results } = await c.env.DB.prepare(`
    SELECT 
      u.*,
      t.name as team_name
    FROM users u
    LEFT JOIN teams t ON u.team_id = t.id
    WHERE u.id = ?
  `).bind(id).all<User>();
  
  if (results.length === 0) {
    return c.json({ error: 'User not found' }, 404);
  }
  
  return c.json(results[0]);
});

// POST /api/users - Créer un nouvel utilisateur
teams.post('/users', async (c) => {
  const body = await c.req.json();
  const { name, email, team_id } = body;
  
  if (!name || !email) {
    return c.json({ error: 'Name and email are required' }, 400);
  }
  
  try {
    const result = await c.env.DB.prepare(`
      INSERT INTO users (name, email, team_id) VALUES (?, ?, ?)
    `).bind(name, email, team_id || null).run();
    
    const userId = result.meta.last_row_id;
    
    const { results } = await c.env.DB.prepare(`
      SELECT 
        u.*,
        t.name as team_name
      FROM users u
      LEFT JOIN teams t ON u.team_id = t.id
      WHERE u.id = ?
    `).bind(userId).all<User>();
    
    return c.json(results[0], 201);
  } catch (error) {
    return c.json({ error: 'Email already exists' }, 409);
  }
});

// PUT /api/users/:id - Mettre à jour un utilisateur
teams.put('/users/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json();
  const { name, email, team_id } = body;
  
  const { results: existing } = await c.env.DB.prepare('SELECT id FROM users WHERE id = ?')
    .bind(id)
    .all();
  
  if (existing.length === 0) {
    return c.json({ error: 'User not found' }, 404);
  }
  
  await c.env.DB.prepare(`
    UPDATE users 
    SET name = ?, email = ?, team_id = ?
    WHERE id = ?
  `).bind(name, email, team_id || null, id).run();
  
  const { results } = await c.env.DB.prepare(`
    SELECT 
      u.*,
      t.name as team_name
    FROM users u
    LEFT JOIN teams t ON u.team_id = t.id
    WHERE u.id = ?
  `).bind(id).all<User>();
  
  return c.json(results[0]);
});

export default teams;
