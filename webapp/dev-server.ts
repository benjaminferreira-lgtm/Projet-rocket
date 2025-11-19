import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import Database from 'better-sqlite3'
import { join } from 'path'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import type { Bindings } from './src/types'
import tasks from './src/routes/tasks'
import importRoute from './src/routes/import'
import reminders from './src/routes/reminders'
import teams from './src/routes/teams'

// Create a D1-compatible wrapper for better-sqlite3
function createD1Database(db: Database.Database) {
  return {
    prepare: (query: string) => {
      return {
        bind: (...params: any[]) => {
          const stmt = db.prepare(query)
          return {
            all: async () => {
              try {
                const results = stmt.all(...params)
                return { results, success: true, meta: { duration: 0 } }
              } catch (error) {
                console.error('DB Error:', error)
                return { results: [], success: false, meta: { duration: 0 } }
              }
            },
            run: async () => {
              try {
                const info = stmt.run(...params)
                return { 
                  success: true, 
                  meta: { 
                    last_row_id: info.lastInsertRowid, 
                    changes: info.changes,
                    duration: 0
                  } 
                }
              } catch (error) {
                console.error('DB Error:', error)
                return { 
                  success: false, 
                  meta: { last_row_id: 0, changes: 0, duration: 0 } 
                }
              }
            },
            first: async () => {
              try {
                const result = stmt.get(...params)
                return result || null
              } catch (error) {
                console.error('DB Error:', error)
                return null
              }
            },
          }
        },
        all: async () => {
          try {
            const results = db.prepare(query).all()
            return { results, success: true, meta: { duration: 0 } }
          } catch (error) {
            console.error('DB Error:', error)
            return { results: [], success: false, meta: { duration: 0 } }
          }
        },
        run: async () => {
          try {
            const info = db.prepare(query).run()
            return { 
              success: true, 
              meta: { 
                last_row_id: info.lastInsertRowid, 
                changes: info.changes,
                duration: 0
              } 
            }
          } catch (error) {
            console.error('DB Error:', error)
            return { 
              success: false, 
              meta: { last_row_id: 0, changes: 0, duration: 0 } 
            }
          }
        },
      }
    },
  }
}

// Initialize SQLite database - use the actual D1 database file
const dbPath = join(process.cwd(), '.wrangler/state/v3/d1/miniflare-D1DatabaseObject/d3e041905f05e515c70eeff7a19bb719b7fd5943de6f9e0a4f0dad6a65e8bfec.sqlite')
console.log('Database path:', dbPath)

let db: Database.Database
try {
  db = new Database(dbPath, { verbose: console.log })
  console.log('✅ Connected to local D1 database')
} catch (error) {
  console.error('Failed to open database:', error)
  process.exit(1)
}

// Create mock bindings for Cloudflare Workers
const mockBindings = {
  DB: createD1Database(db),
  AI: null, // Will use fallback in AIService
}

// Create a new Hono app for development with static file serving
const devApp = new Hono<{ Bindings: Bindings }>()

// Enable CORS for all routes
devApp.use('/*', cors())

// Serve static files from public directory
devApp.use('/static/*', serveStatic({ root: './public' }))

// API routes
devApp.route('/api/tasks', tasks)
devApp.route('/api/import', importRoute)
devApp.route('/api/reminders', reminders)
devApp.route('/api/teams', teams)

// Health check
devApp.get('/api/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Root route - Serve the main HTML page
devApp.get('/', (c) => {
  return c.html(`
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>TaskFlow AI - Gestion intelligente de tâches</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            primary: '#0066FF',
            secondary: '#00D4FF',
            dark: '#0A0A0A',
            'dark-card': '#141414',
            'dark-border': '#1F1F1F'
          }
        }
      }
    }
  </script>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      background: #0A0A0A;
      color: #FFFFFF;
    }
    
    .gradient-text {
      background: linear-gradient(135deg, #0066FF 0%, #00D4FF 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .card {
      background: #141414;
      border: 1px solid #1F1F1F;
      border-radius: 12px;
      transition: all 0.3s ease;
    }
    
    .card:hover {
      border-color: #0066FF;
      transform: translateY(-2px);
    }
    
    .btn-primary {
      background: linear-gradient(135deg, #0066FF 0%, #00D4FF 100%);
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    
    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(0, 102, 255, 0.4);
    }
    
    .sidebar-link {
      display: flex;
      align-items: center;
      padding: 12px 16px;
      color: #888;
      text-decoration: none;
      border-radius: 8px;
      transition: all 0.3s ease;
      margin-bottom: 4px;
    }
    
    .sidebar-link:hover, .sidebar-link.active {
      background: #1F1F1F;
      color: #0066FF;
    }
    
    .sidebar-link i {
      width: 20px;
      margin-right: 12px;
    }
    
    .loading {
      display: none;
    }
    
    .loading.active {
      display: block;
    }
    
    .modal {
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.8);
      z-index: 1000;
      align-items: center;
      justify-content: center;
    }
    
    .modal.active {
      display: flex;
    }
    
    .modal-content {
      background: #141414;
      border: 1px solid #1F1F1F;
      border-radius: 16px;
      padding: 32px;
      max-width: 600px;
      width: 90%;
      max-height: 80vh;
      overflow-y: auto;
    }
    
    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
    }
    
    .badge-dev { background: rgba(139, 92, 246, 0.2); color: #A78BFA; }
    .badge-seo { background: rgba(34, 197, 94, 0.2); color: #86EFAC; }
    .badge-marketing { background: rgba(251, 146, 60, 0.2); color: #FDBA74; }
    .badge-autre { background: rgba(156, 163, 175, 0.2); color: #D1D5DB; }
    
    .badge-urgent { background: rgba(239, 68, 68, 0.2); color: #FCA5A5; }
    .badge-high { background: rgba(251, 146, 60, 0.2); color: #FDBA74; }
    .badge-medium { background: rgba(59, 130, 246, 0.2); color: #93C5FD; }
    .badge-low { background: rgba(156, 163, 175, 0.2); color: #D1D5DB; }
    
    .badge-overdue { background: rgba(239, 68, 68, 0.2); color: #FCA5A5; }
    .badge-in_progress { background: rgba(59, 130, 246, 0.2); color: #93C5FD; }
    .badge-pending { background: rgba(251, 146, 60, 0.2); color: #FDBA74; }
    .badge-completed { background: rgba(34, 197, 94, 0.2); color: #86EFAC; }
  </style>
</head>
<body>
  <div class="flex h-screen">
    <!-- Sidebar -->
    <div class="w-64 bg-dark-card border-r border-dark-border flex flex-col">
      <div class="p-6">
        <h1 class="text-2xl font-bold gradient-text">TaskFlow AI</h1>
        <p class="text-xs text-gray-500 mt-1">Gestion intelligente de tâches</p>
      </div>
      
      <nav class="flex-1 px-4">
        <a href="#dashboard" class="sidebar-link active" data-page="dashboard">
          <i class="fas fa-chart-line"></i>
          Dashboard
        </a>
        <a href="#tasks" class="sidebar-link" data-page="tasks">
          <i class="fas fa-tasks"></i>
          Tâches
        </a>
        <a href="#import" class="sidebar-link" data-page="import">
          <i class="fas fa-file-import"></i>
          Import
        </a>
        <a href="#reminders" class="sidebar-link" data-page="reminders">
          <i class="fas fa-bell"></i>
          Relances
        </a>
        <a href="#teams" class="sidebar-link" data-page="teams">
          <i class="fas fa-users"></i>
          Équipes
        </a>
      </nav>
      
      <div class="p-4 border-t border-dark-border">
        <p class="text-xs text-gray-500">© 2025 TaskFlow AI</p>
      </div>
    </div>
    
    <!-- Main Content -->
    <div class="flex-1 overflow-y-auto">
      <div id="page-content" class="p-8">
        <!-- Content will be loaded here -->
      </div>
    </div>
  </div>
  
  <!-- Loading Overlay -->
  <div id="loading" class="loading fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
    <div class="text-center">
      <div class="inline-block animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary"></div>
      <p class="mt-4 text-lg">Chargement...</p>
    </div>
  </div>
  
  <script src="/static/app.js"></script>
</body>
</html>
  `)
})

const port = 3000

console.log(`\n🚀 Starting TaskFlow AI dev server on http://0.0.0.0:${port}`)
console.log('📝 Note: AI features will use fallback mode (real AI available in production)')
console.log('💾 Using local D1 database\n')

serve({
  fetch: (request: Request) => devApp.fetch(request, mockBindings as any),
  port,
  hostname: '0.0.0.0',
})

console.log(`✅ Server is running on http://localhost:${port}\n`)
