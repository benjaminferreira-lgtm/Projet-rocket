// TaskFlow AI - Frontend Application
console.log('TaskFlow AI - JavaScript loaded');

const API_BASE = '/api';
let currentPage = 'dashboard';
let allTasks = [];
let allTeams = [];
let allUsers = [];
let currentTaskDetail = null;

// Utility Functions
function showLoading() {
  console.log('showLoading() called');
  const loadingEl = document.getElementById('loading');
  console.log('Loading element:', loadingEl);
  if (loadingEl) {
    loadingEl.classList.add('active');
    console.log('Added active class to loading');
  }
}

function hideLoading() {
  console.log('hideLoading() called');
  const loadingEl = document.getElementById('loading');
  if (loadingEl) {
    loadingEl.classList.remove('active');
    console.log('Removed active class from loading');
  }
}

function formatDate(dateString) {
  if (!dateString) return 'Non définie';
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', { 
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatDateShort(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', { 
    day: '2-digit', 
    month: '2-digit'
  });
}

function getCategoryBadge(category) {
  const classes = {
    'Dev': 'badge-dev',
    'SEO': 'badge-seo',
    'Marketing': 'badge-marketing',
    'Autre': 'badge-autre'
  };
  return `<span class="badge ${classes[category] || 'badge-autre'}">${category}</span>`;
}

function getPriorityBadge(priority) {
  const classes = {
    'urgent': 'badge-urgent',
    'high': 'badge-high',
    'medium': 'badge-medium',
    'low': 'badge-low'
  };
  const labels = {
    'urgent': 'Urgent',
    'high': 'Haute',
    'medium': 'Moyenne',
    'low': 'Basse'
  };
  return `<span class="badge ${classes[priority] || 'badge-medium'}">${labels[priority] || priority}</span>`;
}

function getStatusBadge(status) {
  const classes = {
    'overdue': 'badge-overdue',
    'in_progress': 'badge-in_progress',
    'pending': 'badge-pending',
    'completed': 'badge-completed'
  };
  const labels = {
    'overdue': 'En retard',
    'in_progress': 'En cours',
    'pending': 'À faire',
    'completed': 'Terminée'
  };
  return `<span class="badge ${classes[status] || 'badge-pending'}">${labels[status] || status}</span>`;
}

// API Calls
async function fetchTasks(filters = {}) {
  const params = new URLSearchParams(filters);
  const response = await fetch(`${API_BASE}/tasks?${params}`);
  return response.json();
}

async function fetchTask(id) {
  const response = await fetch(`${API_BASE}/tasks/${id}`);
  return response.json();
}

async function updateTask(id, data) {
  const response = await fetch(`${API_BASE}/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return response.json();
}

async function deleteTask(id) {
  const response = await fetch(`${API_BASE}/tasks/${id}`, {
    method: 'DELETE'
  });
  return response.json();
}

async function fetchDashboardStats() {
  const response = await fetch(`${API_BASE}/tasks/stats/dashboard`);
  return response.json();
}

async function analyzeText(text) {
  const response = await fetch(`${API_BASE}/import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });
  return response.json();
}

async function confirmTasks(tasks) {
  const response = await fetch(`${API_BASE}/import/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tasks })
  });
  return response.json();
}

async function fetchReminders(filters = {}) {
  const params = new URLSearchParams(filters);
  const response = await fetch(`${API_BASE}/reminders?${params}`);
  return response.json();
}

async function fetchPendingTasksForReminders() {
  const response = await fetch(`${API_BASE}/reminders/pending-tasks`);
  return response.json();
}

async function generateReminder(taskId) {
  const response = await fetch(`${API_BASE}/reminders/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task_id: taskId })
  });
  return response.json();
}

async function sendReminder(id) {
  const response = await fetch(`${API_BASE}/reminders/${id}/send`, {
    method: 'POST'
  });
  return response.json();
}

async function fetchTeams() {
  const response = await fetch(`${API_BASE}/teams`);
  return response.json();
}

async function fetchUsers() {
  const response = await fetch(`${API_BASE}/teams/users/all`);
  return response.json();
}

async function fetchTeamMembers(teamId) {
  const response = await fetch(`${API_BASE}/teams/${teamId}/members`);
  return response.json();
}

async function fetchTeamTasks(teamId) {
  const response = await fetch(`${API_BASE}/teams/${teamId}/tasks`);
  return response.json();
}

// Page Renderers
async function renderDashboard() {
  showLoading();
  try {
    const stats = await fetchDashboardStats();
    
    const html = `
      <div>
        <h1 class="text-3xl font-bold mb-8">Dashboard</h1>
        
        <!-- Stats Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div class="card p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-gray-400 text-sm">Total</p>
                <p class="text-3xl font-bold mt-1">${stats.total_tasks}</p>
              </div>
              <i class="fas fa-tasks text-3xl text-primary"></i>
            </div>
          </div>
          
          <div class="card p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-gray-400 text-sm">À faire</p>
                <p class="text-3xl font-bold mt-1">${stats.pending_tasks}</p>
              </div>
              <i class="fas fa-clock text-3xl text-orange-400"></i>
            </div>
          </div>
          
          <div class="card p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-gray-400 text-sm">En cours</p>
                <p class="text-3xl font-bold mt-1">${stats.in_progress_tasks}</p>
              </div>
              <i class="fas fa-spinner text-3xl text-blue-400"></i>
            </div>
          </div>
          
          <div class="card p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-gray-400 text-sm">Terminées</p>
                <p class="text-3xl font-bold mt-1">${stats.completed_tasks}</p>
              </div>
              <i class="fas fa-check-circle text-3xl text-green-400"></i>
            </div>
          </div>
          
          <div class="card p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-gray-400 text-sm">En retard</p>
                <p class="text-3xl font-bold mt-1">${stats.overdue_tasks}</p>
              </div>
              <i class="fas fa-exclamation-triangle text-3xl text-red-400"></i>
            </div>
          </div>
        </div>
        
        <!-- Category Stats -->
        <div class="card p-6 mb-8">
          <h2 class="text-xl font-bold mb-4">Tâches par catégorie</h2>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="text-center">
              <p class="text-2xl font-bold text-purple-400">${stats.tasks_by_category.Dev}</p>
              <p class="text-gray-400 text-sm mt-1">Développement</p>
            </div>
            <div class="text-center">
              <p class="text-2xl font-bold text-green-400">${stats.tasks_by_category.SEO}</p>
              <p class="text-gray-400 text-sm mt-1">SEO</p>
            </div>
            <div class="text-center">
              <p class="text-2xl font-bold text-orange-400">${stats.tasks_by_category.Marketing}</p>
              <p class="text-gray-400 text-sm mt-1">Marketing</p>
            </div>
            <div class="text-center">
              <p class="text-2xl font-bold text-gray-400">${stats.tasks_by_category.Autre}</p>
              <p class="text-gray-400 text-sm mt-1">Autre</p>
            </div>
          </div>
        </div>
        
        <!-- Recent Tasks -->
        <div class="card p-6">
          <h2 class="text-xl font-bold mb-4">Tâches récentes</h2>
          ${stats.recent_tasks.length === 0 ? '<p class="text-gray-400">Aucune tâche</p>' : `
            <div class="space-y-3">
              ${stats.recent_tasks.map(task => `
                <div class="flex items-center justify-between p-4 bg-dark rounded-lg hover:bg-dark-card transition cursor-pointer" onclick="viewTaskDetail(${task.id})">
                  <div class="flex-1">
                    <div class="flex items-center gap-3 mb-2">
                      <h3 class="font-semibold">${task.title}</h3>
                      ${getCategoryBadge(task.category)}
                      ${getPriorityBadge(task.priority)}
                      ${getStatusBadge(task.status)}
                    </div>
                    <p class="text-sm text-gray-400">
                      ${task.owner_name || 'Non assigné'} • ${formatDateShort(task.deadline)}
                    </p>
                  </div>
                  <i class="fas fa-chevron-right text-gray-600"></i>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;
    
    document.getElementById('page-content').innerHTML = html;
  } catch (error) {
    console.error('Error loading dashboard:', error);
    document.getElementById('page-content').innerHTML = '<p class="text-red-400">Erreur de chargement</p>';
  } finally {
    hideLoading();
  }
}

async function renderTasks() {
  showLoading();
  try {
    allTasks = await fetchTasks();
    allUsers = await fetchUsers();
    
    const html = `
      <div>
        <div class="flex items-center justify-between mb-8">
          <h1 class="text-3xl font-bold">Tâches</h1>
          <button onclick="showCreateTaskModal()" class="btn-primary">
            <i class="fas fa-plus mr-2"></i>
            Nouvelle tâche
          </button>
        </div>
        
        <!-- Filters -->
        <div class="card p-4 mb-6">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <select id="filter-status" class="bg-dark border border-dark-border rounded px-4 py-2 text-white" onchange="applyTaskFilters()">
              <option value="">Tous les statuts</option>
              <option value="pending">À faire</option>
              <option value="in_progress">En cours</option>
              <option value="completed">Terminée</option>
              <option value="overdue">En retard</option>
            </select>
            
            <select id="filter-category" class="bg-dark border border-dark-border rounded px-4 py-2 text-white" onchange="applyTaskFilters()">
              <option value="">Toutes les catégories</option>
              <option value="Dev">Développement</option>
              <option value="SEO">SEO</option>
              <option value="Marketing">Marketing</option>
              <option value="Autre">Autre</option>
            </select>
            
            <select id="filter-priority" class="bg-dark border border-dark-border rounded px-4 py-2 text-white" onchange="applyTaskFilters()">
              <option value="">Toutes les priorités</option>
              <option value="urgent">Urgent</option>
              <option value="high">Haute</option>
              <option value="medium">Moyenne</option>
              <option value="low">Basse</option>
            </select>
            
            <button onclick="resetTaskFilters()" class="bg-dark-card border border-dark-border rounded px-4 py-2 text-white hover:bg-dark transition">
              <i class="fas fa-redo mr-2"></i>
              Réinitialiser
            </button>
          </div>
        </div>
        
        <!-- Tasks List -->
        <div id="tasks-list" class="space-y-4">
          ${renderTasksList(allTasks)}
        </div>
      </div>
      
      <!-- Task Detail Modal -->
      <div id="task-modal" class="modal">
        <div class="modal-content">
          <div id="task-modal-content"></div>
        </div>
      </div>
      
      <!-- Create Task Modal -->
      <div id="create-task-modal" class="modal">
        <div class="modal-content">
          <h2 class="text-2xl font-bold mb-6">Nouvelle tâche</h2>
          <form id="create-task-form" onsubmit="handleCreateTask(event)">
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium mb-2">Titre *</label>
                <input type="text" name="title" required class="w-full bg-dark border border-dark-border rounded px-4 py-2 text-white">
              </div>
              
              <div>
                <label class="block text-sm font-medium mb-2">Description</label>
                <textarea name="description" rows="4" class="w-full bg-dark border border-dark-border rounded px-4 py-2 text-white"></textarea>
              </div>
              
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium mb-2">Catégorie</label>
                  <select name="category" class="w-full bg-dark border border-dark-border rounded px-4 py-2 text-white">
                    <option value="Autre">Autre</option>
                    <option value="Dev">Développement</option>
                    <option value="SEO">SEO</option>
                    <option value="Marketing">Marketing</option>
                  </select>
                </div>
                
                <div>
                  <label class="block text-sm font-medium mb-2">Priorité</label>
                  <select name="priority" class="w-full bg-dark border border-dark-border rounded px-4 py-2 text-white">
                    <option value="medium">Moyenne</option>
                    <option value="low">Basse</option>
                    <option value="high">Haute</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
              
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium mb-2">Responsable</label>
                  <select name="owner_id" class="w-full bg-dark border border-dark-border rounded px-4 py-2 text-white">
                    <option value="">Non assigné</option>
                    ${allUsers.map(u => `<option value="${u.id}">${u.name}</option>`).join('')}
                  </select>
                </div>
                
                <div>
                  <label class="block text-sm font-medium mb-2">Deadline</label>
                  <input type="datetime-local" name="deadline" class="w-full bg-dark border border-dark-border rounded px-4 py-2 text-white">
                </div>
              </div>
              
              <div class="flex gap-4 pt-4">
                <button type="submit" class="btn-primary flex-1">Créer</button>
                <button type="button" onclick="hideCreateTaskModal()" class="flex-1 bg-dark-card border border-dark-border rounded px-4 py-2 text-white hover:bg-dark transition">Annuler</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    `;
    
    document.getElementById('page-content').innerHTML = html;
  } catch (error) {
    console.error('Error loading tasks:', error);
    document.getElementById('page-content').innerHTML = '<p class="text-red-400">Erreur de chargement</p>';
  } finally {
    hideLoading();
  }
}

function renderTasksList(tasks) {
  if (tasks.length === 0) {
    return '<div class="card p-8 text-center"><p class="text-gray-400">Aucune tâche trouvée</p></div>';
  }
  
  return tasks.map(task => `
    <div class="card p-6 cursor-pointer" onclick="viewTaskDetail(${task.id})">
      <div class="flex items-start justify-between">
        <div class="flex-1">
          <div class="flex items-center gap-3 mb-2">
            <h3 class="text-lg font-semibold">${task.title}</h3>
            ${getCategoryBadge(task.category)}
            ${getPriorityBadge(task.priority)}
            ${getStatusBadge(task.status)}
          </div>
          
          ${task.description ? `<p class="text-gray-400 mb-3">${task.description.substring(0, 150)}${task.description.length > 150 ? '...' : ''}</p>` : ''}
          
          <div class="flex items-center gap-4 text-sm text-gray-500">
            <span><i class="fas fa-user mr-2"></i>${task.owner_name || 'Non assigné'}</span>
            ${task.deadline ? `<span><i class="fas fa-calendar mr-2"></i>${formatDateShort(task.deadline)}</span>` : ''}
            ${task.team_name ? `<span><i class="fas fa-users mr-2"></i>${task.team_name}</span>` : ''}
          </div>
        </div>
        
        <i class="fas fa-chevron-right text-gray-600 ml-4"></i>
      </div>
    </div>
  `).join('');
}

async function viewTaskDetail(taskId) {
  showLoading();
  try {
    const task = await fetchTask(taskId);
    currentTaskDetail = task;
    
    const modal = document.getElementById('task-modal');
    const content = document.getElementById('task-modal-content');
    
    content.innerHTML = `
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-2xl font-bold">Détails de la tâche</h2>
        <button onclick="hideTaskModal()" class="text-gray-400 hover:text-white">
          <i class="fas fa-times text-2xl"></i>
        </button>
      </div>
      
      <div class="space-y-6">
        <div>
          <h3 class="text-xl font-semibold mb-2">${task.title}</h3>
          <div class="flex gap-2 mb-4">
            ${getCategoryBadge(task.category)}
            ${getPriorityBadge(task.priority)}
            ${getStatusBadge(task.status)}
          </div>
        </div>
        
        ${task.description ? `
          <div>
            <h4 class="font-semibold text-gray-400 mb-2">Description</h4>
            <p class="text-gray-300">${task.description}</p>
          </div>
        ` : ''}
        
        ${task.source_text ? `
          <div>
            <h4 class="font-semibold text-gray-400 mb-2">Message source</h4>
            <p class="text-gray-300 text-sm bg-dark p-4 rounded">${task.source_text}</p>
          </div>
        ` : ''}
        
        <div class="grid grid-cols-2 gap-4">
          <div>
            <h4 class="font-semibold text-gray-400 mb-2">Responsable</h4>
            <p class="text-white">${task.owner_name || 'Non assigné'}</p>
          </div>
          
          <div>
            <h4 class="font-semibold text-gray-400 mb-2">Deadline</h4>
            <p class="text-white">${formatDate(task.deadline)}</p>
          </div>
          
          <div>
            <h4 class="font-semibold text-gray-400 mb-2">Créée le</h4>
            <p class="text-white">${formatDate(task.created_at)}</p>
          </div>
          
          <div>
            <h4 class="font-semibold text-gray-400 mb-2">Modifiée le</h4>
            <p class="text-white">${formatDate(task.updated_at)}</p>
          </div>
        </div>
        
        <div class="flex gap-4 pt-4 border-t border-dark-border">
          <button onclick="generateReminderForTask(${task.id})" class="btn-primary flex-1">
            <i class="fas fa-bell mr-2"></i>
            Générer relance
          </button>
          <button onclick="editTaskStatus(${task.id})" class="flex-1 bg-dark-card border border-dark-border rounded px-4 py-2 text-white hover:bg-dark transition">
            <i class="fas fa-edit mr-2"></i>
            Modifier statut
          </button>
        </div>
      </div>
    `;
    
    modal.classList.add('active');
  } catch (error) {
    console.error('Error loading task detail:', error);
    alert('Erreur lors du chargement de la tâche');
  } finally {
    hideLoading();
  }
}

function hideTaskModal() {
  document.getElementById('task-modal').classList.remove('active');
  currentTaskDetail = null;
}

function showCreateTaskModal() {
  document.getElementById('create-task-modal').classList.add('active');
}

function hideCreateTaskModal() {
  document.getElementById('create-task-modal').classList.remove('active');
  document.getElementById('create-task-form').reset();
}

async function handleCreateTask(event) {
  event.preventDefault();
  showLoading();
  
  const formData = new FormData(event.target);
  const data = {
    title: formData.get('title'),
    description: formData.get('description'),
    category: formData.get('category'),
    priority: formData.get('priority'),
    owner_id: formData.get('owner_id') ? parseInt(formData.get('owner_id')) : null,
    deadline: formData.get('deadline') || null,
    status: 'pending'
  };
  
  try {
    const response = await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    if (response.ok) {
      hideCreateTaskModal();
      await renderTasks();
    } else {
      alert('Erreur lors de la création de la tâche');
    }
  } catch (error) {
    console.error('Error creating task:', error);
    alert('Erreur lors de la création de la tâche');
  } finally {
    hideLoading();
  }
}

async function editTaskStatus(taskId) {
  const newStatus = prompt('Nouveau statut (pending, in_progress, completed, overdue):');
  if (newStatus && ['pending', 'in_progress', 'completed', 'overdue'].includes(newStatus)) {
    showLoading();
    try {
      await updateTask(taskId, { ...currentTaskDetail, status: newStatus });
      hideTaskModal();
      await renderTasks();
    } catch (error) {
      console.error('Error updating task:', error);
      alert('Erreur lors de la mise à jour');
    } finally {
      hideLoading();
    }
  }
}

async function generateReminderForTask(taskId) {
  showLoading();
  try {
    await generateReminder(taskId);
    hideTaskModal();
    alert('Relance générée avec succès !');
    navigateTo('reminders');
  } catch (error) {
    console.error('Error generating reminder:', error);
    alert('Erreur lors de la génération de la relance');
  } finally {
    hideLoading();
  }
}

async function applyTaskFilters() {
  const status = document.getElementById('filter-status').value;
  const category = document.getElementById('filter-category').value;
  const priority = document.getElementById('filter-priority').value;
  
  let filtered = allTasks;
  
  if (status) {
    filtered = filtered.filter(t => t.status === status);
  }
  
  if (category) {
    filtered = filtered.filter(t => t.category === category);
  }
  
  if (priority) {
    filtered = filtered.filter(t => t.priority === priority);
  }
  
  document.getElementById('tasks-list').innerHTML = renderTasksList(filtered);
}

function resetTaskFilters() {
  document.getElementById('filter-status').value = '';
  document.getElementById('filter-category').value = '';
  document.getElementById('filter-priority').value = '';
  document.getElementById('tasks-list').innerHTML = renderTasksList(allTasks);
}

async function renderImport() {
  const html = `
    <div>
      <h1 class="text-3xl font-bold mb-8">Import de messages</h1>
      
      <div class="card p-6 mb-6">
        <h2 class="text-xl font-bold mb-4">Coller un email, message ou transcription</h2>
        <p class="text-gray-400 mb-4">L'IA va extraire automatiquement les tâches, deadlines et responsables.</p>
        
        <textarea 
          id="import-text" 
          rows="10" 
          placeholder="Collez ici votre email, message Slack ou transcription de réunion..."
          class="w-full bg-dark border border-dark-border rounded px-4 py-3 text-white mb-4"
        ></textarea>
        
        <button onclick="handleAnalyzeText()" class="btn-primary w-full">
          <i class="fas fa-magic mr-2"></i>
          Analyser avec l'IA
        </button>
      </div>
      
      <div id="extracted-tasks" class="hidden">
        <div class="card p-6">
          <h2 class="text-xl font-bold mb-4">Tâches extraites</h2>
          <div id="extracted-tasks-list" class="space-y-4 mb-6"></div>
          <button onclick="handleConfirmTasks()" class="btn-primary w-full">
            <i class="fas fa-check mr-2"></i>
            Confirmer et créer les tâches
          </button>
        </div>
      </div>
    </div>
  `;
  
  document.getElementById('page-content').innerHTML = html;
}

let extractedTasksData = null;

async function handleAnalyzeText() {
  const text = document.getElementById('import-text').value.trim();
  
  if (!text) {
    alert('Veuillez saisir du texte à analyser');
    return;
  }
  
  showLoading();
  try {
    const result = await analyzeText(text);
    extractedTasksData = result.extracted_tasks;
    
    const container = document.getElementById('extracted-tasks');
    const list = document.getElementById('extracted-tasks-list');
    
    list.innerHTML = extractedTasksData.map((task, index) => `
      <div class="bg-dark p-4 rounded">
        <div class="flex items-center justify-between mb-3">
          <h3 class="font-semibold">${task.title}</h3>
          <div class="flex gap-2">
            ${getCategoryBadge(task.category)}
            ${getPriorityBadge(task.priority)}
          </div>
        </div>
        
        <p class="text-gray-400 text-sm mb-3">${task.description}</p>
        
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span class="text-gray-500">Responsable:</span>
            <span class="text-white ml-2">${task.owner || 'Non défini'}</span>
          </div>
          <div>
            <span class="text-gray-500">Deadline:</span>
            <span class="text-white ml-2">${task.deadline ? formatDate(task.deadline) : 'Non définie'}</span>
          </div>
        </div>
      </div>
    `).join('');
    
    container.classList.remove('hidden');
  } catch (error) {
    console.error('Error analyzing text:', error);
    alert('Erreur lors de l\'analyse du texte');
  } finally {
    hideLoading();
  }
}

async function handleConfirmTasks() {
  if (!extractedTasksData || extractedTasksData.length === 0) {
    return;
  }
  
  showLoading();
  try {
    await confirmTasks(extractedTasksData);
    alert(`${extractedTasksData.length} tâche(s) créée(s) avec succès !`);
    navigateTo('tasks');
  } catch (error) {
    console.error('Error confirming tasks:', error);
    alert('Erreur lors de la création des tâches');
  } finally {
    hideLoading();
  }
}

async function renderReminders() {
  showLoading();
  try {
    const [reminders, pendingTasks] = await Promise.all([
      fetchReminders(),
      fetchPendingTasksForReminders()
    ]);
    
    const html = `
      <div>
        <h1 class="text-3xl font-bold mb-8">Relances</h1>
        
        <!-- Pending Tasks Section -->
        <div class="card p-6 mb-6">
          <h2 class="text-xl font-bold mb-4">
            <i class="fas fa-exclamation-circle text-orange-400 mr-2"></i>
            Tâches nécessitant une relance (${pendingTasks.length})
          </h2>
          
          ${pendingTasks.length === 0 ? '<p class="text-gray-400">Aucune tâche nécessitant une relance</p>' : `
            <div class="space-y-3">
              ${pendingTasks.map(task => `
                <div class="bg-dark p-4 rounded flex items-center justify-between">
                  <div class="flex-1">
                    <div class="flex items-center gap-3 mb-2">
                      <h3 class="font-semibold">${task.title}</h3>
                      ${getCategoryBadge(task.category)}
                      ${getStatusBadge(task.status)}
                    </div>
                    <p class="text-sm text-gray-400">
                      ${task.owner_name || 'Non assigné'} • ${formatDateShort(task.deadline)}
                    </p>
                  </div>
                  <button onclick="generateReminderForTask(${task.id})" class="btn-primary">
                    <i class="fas fa-bell mr-2"></i>
                    Générer relance
                  </button>
                </div>
              `).join('')}
            </div>
          `}
        </div>
        
        <!-- Reminders History -->
        <div class="card p-6">
          <h2 class="text-xl font-bold mb-4">
            <i class="fas fa-history mr-2"></i>
            Historique des relances (${reminders.length})
          </h2>
          
          ${reminders.length === 0 ? '<p class="text-gray-400">Aucune relance</p>' : `
            <div class="space-y-4">
              ${reminders.map(reminder => `
                <div class="bg-dark p-6 rounded">
                  <div class="flex items-center justify-between mb-4">
                    <div>
                      <h3 class="font-semibold mb-1">${reminder.task_title}</h3>
                      <p class="text-sm text-gray-400">
                        Pour: ${reminder.owner_name || 'Non assigné'} • 
                        ${reminder.status === 'sent' ? `Envoyée le ${formatDate(reminder.sent_at)}` : 'En attente'}
                      </p>
                    </div>
                    ${reminder.status === 'pending' ? `
                      <button onclick="handleSendReminder(${reminder.id})" class="btn-primary">
                        <i class="fas fa-paper-plane mr-2"></i>
                        Envoyer
                      </button>
                    ` : `
                      <span class="badge badge-completed">
                        <i class="fas fa-check mr-1"></i>
                        Envoyée
                      </span>
                    `}
                  </div>
                  
                  <div class="bg-dark-card p-4 rounded border border-dark-border">
                    <p class="text-gray-300 whitespace-pre-line">${reminder.text}</p>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;
    
    document.getElementById('page-content').innerHTML = html;
  } catch (error) {
    console.error('Error loading reminders:', error);
    document.getElementById('page-content').innerHTML = '<p class="text-red-400">Erreur de chargement</p>';
  } finally {
    hideLoading();
  }
}

async function handleSendReminder(reminderId) {
  if (!confirm('Êtes-vous sûr de vouloir envoyer cette relance ?')) {
    return;
  }
  
  showLoading();
  try {
    await sendReminder(reminderId);
    alert('Relance envoyée avec succès !');
    await renderReminders();
  } catch (error) {
    console.error('Error sending reminder:', error);
    alert('Erreur lors de l\'envoi de la relance');
  } finally {
    hideLoading();
  }
}

async function renderTeams() {
  showLoading();
  try {
    allTeams = await fetchTeams();
    allUsers = await fetchUsers();
    
    const html = `
      <div>
        <h1 class="text-3xl font-bold mb-8">Équipes</h1>
        
        <!-- Teams Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          ${allTeams.map(team => `
            <div class="card p-6 cursor-pointer" onclick="viewTeamDetail(${team.id})">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-xl font-semibold">${team.name}</h3>
                <i class="fas fa-users text-2xl text-primary"></i>
              </div>
              <p class="text-gray-400">
                <i class="fas fa-user mr-2"></i>
                ${team.member_count || 0} membre(s)
              </p>
            </div>
          `).join('')}
        </div>
        
        <!-- All Users -->
        <div class="card p-6">
          <h2 class="text-xl font-bold mb-4">Tous les utilisateurs (${allUsers.length})</h2>
          <div class="space-y-3">
            ${allUsers.map(user => `
              <div class="bg-dark p-4 rounded flex items-center justify-between">
                <div>
                  <h3 class="font-semibold">${user.name}</h3>
                  <p class="text-sm text-gray-400">
                    ${user.email} ${user.team_name ? `• ${user.team_name}` : ''}
                  </p>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
      
      <!-- Team Detail Modal -->
      <div id="team-modal" class="modal">
        <div class="modal-content">
          <div id="team-modal-content"></div>
        </div>
      </div>
    `;
    
    document.getElementById('page-content').innerHTML = html;
  } catch (error) {
    console.error('Error loading teams:', error);
    document.getElementById('page-content').innerHTML = '<p class="text-red-400">Erreur de chargement</p>';
  } finally {
    hideLoading();
  }
}

async function viewTeamDetail(teamId) {
  showLoading();
  try {
    const [members, tasks] = await Promise.all([
      fetchTeamMembers(teamId),
      fetchTeamTasks(teamId)
    ]);
    
    const team = allTeams.find(t => t.id === teamId);
    
    const modal = document.getElementById('team-modal');
    const content = document.getElementById('team-modal-content');
    
    content.innerHTML = `
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-2xl font-bold">${team.name}</h2>
        <button onclick="hideTeamModal()" class="text-gray-400 hover:text-white">
          <i class="fas fa-times text-2xl"></i>
        </button>
      </div>
      
      <div class="space-y-6">
        <div>
          <h3 class="font-semibold text-lg mb-3">Membres (${members.length})</h3>
          ${members.length === 0 ? '<p class="text-gray-400">Aucun membre</p>' : `
            <div class="space-y-2">
              ${members.map(member => `
                <div class="bg-dark p-3 rounded">
                  <p class="font-semibold">${member.name}</p>
                  <p class="text-sm text-gray-400">${member.email}</p>
                </div>
              `).join('')}
            </div>
          `}
        </div>
        
        <div>
          <h3 class="font-semibold text-lg mb-3">Tâches (${tasks.length})</h3>
          ${tasks.length === 0 ? '<p class="text-gray-400">Aucune tâche</p>' : `
            <div class="space-y-2 max-h-96 overflow-y-auto">
              ${tasks.map(task => `
                <div class="bg-dark p-3 rounded cursor-pointer hover:bg-dark-card transition" onclick="hideTeamModal(); viewTaskDetail(${task.id})">
                  <div class="flex items-center gap-2 mb-1">
                    <p class="font-semibold">${task.title}</p>
                    ${getCategoryBadge(task.category)}
                    ${getStatusBadge(task.status)}
                  </div>
                  <p class="text-sm text-gray-400">${task.owner_name} • ${formatDateShort(task.deadline)}</p>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;
    
    modal.classList.add('active');
  } catch (error) {
    console.error('Error loading team detail:', error);
    alert('Erreur lors du chargement de l\'équipe');
  } finally {
    hideLoading();
  }
}

function hideTeamModal() {
  document.getElementById('team-modal').classList.remove('active');
}

// Navigation
function navigateTo(page) {
  currentPage = page;
  
  // Update sidebar active state
  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('data-page') === page) {
      link.classList.add('active');
    }
  });
  
  // Render page
  switch (page) {
    case 'dashboard':
      renderDashboard();
      break;
    case 'tasks':
      renderTasks();
      break;
    case 'import':
      renderImport();
      break;
    case 'reminders':
      renderReminders();
      break;
    case 'teams':
      renderTeams();
      break;
  }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOMContentLoaded event fired');
  console.log('Starting TaskFlow AI initialization...');
  
  // Navigation clicks
  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = link.getAttribute('data-page');
      navigateTo(page);
    });
  });
  
  // Close modals on background click
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  });
  
  // Initial load
  renderDashboard().catch(error => {
    console.error('Error loading dashboard:', error);
    hideLoading();
    document.getElementById('page-content').innerHTML = '<div class="text-red-400"><h2 class="text-2xl mb-4">Erreur de chargement</h2><p>' + error.message + '</p></div>';
  });
});
