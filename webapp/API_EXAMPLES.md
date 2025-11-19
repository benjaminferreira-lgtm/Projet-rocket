# 🔌 Exemples d'Utilisation de l'API TaskFlow AI

## Base URL

**Développement** : `https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai`

**Production** : `https://taskflow-ai.pages.dev` (après déploiement)

---

## 📋 Tasks API

### 1. Récupérer toutes les tâches

```bash
curl https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/tasks
```

**Réponse** :
```json
[
  {
    "id": 1,
    "title": "Corriger le bug de connexion",
    "description": "Bug critique empêchant les utilisateurs de se connecter",
    "source_text": "Email de Alice: Le formulaire de connexion ne fonctionne plus depuis hier. Urgent à corriger!",
    "deadline": "2025-11-20 12:05:20",
    "category": "Dev",
    "owner_id": 1,
    "status": "in_progress",
    "priority": "urgent",
    "created_at": "2025-11-19 12:05:20",
    "updated_at": "2025-11-19 12:05:20",
    "owner_name": "Alice Martin",
    "owner_email": "alice@taskflow.ai",
    "team_name": "Développement"
  }
]
```

### 2. Filtrer les tâches par statut

```bash
curl "https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/tasks?status=overdue"
```

### 3. Filtrer par catégorie et priorité

```bash
curl "https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/tasks?category=Dev&priority=urgent"
```

### 4. Récupérer une tâche spécifique

```bash
curl https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/tasks/1
```

### 5. Créer une nouvelle tâche

```bash
curl -X POST https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Implémenter la recherche globale",
    "description": "Ajouter une barre de recherche pour trouver rapidement les tâches",
    "category": "Dev",
    "priority": "medium",
    "owner_id": 2,
    "deadline": "2025-11-25 17:00:00",
    "status": "pending"
  }'
```

**Réponse** :
```json
{
  "id": 6,
  "title": "Implémenter la recherche globale",
  "description": "Ajouter une barre de recherche pour trouver rapidement les tâches",
  "source_text": null,
  "deadline": "2025-11-25 17:00:00",
  "category": "Dev",
  "owner_id": 2,
  "status": "pending",
  "priority": "medium",
  "created_at": "2025-11-19 13:30:00",
  "updated_at": "2025-11-19 13:30:00",
  "owner_name": "Bob Dupont",
  "owner_email": "bob@taskflow.ai",
  "team_name": "Développement"
}
```

### 6. Modifier une tâche

```bash
curl -X PUT https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Corriger le bug de connexion",
    "description": "Bug critique empêchant les utilisateurs de se connecter",
    "category": "Dev",
    "priority": "urgent",
    "owner_id": 1,
    "deadline": "2025-11-20 12:05:20",
    "status": "completed"
  }'
```

### 7. Supprimer une tâche

```bash
curl -X DELETE https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/tasks/6
```

**Réponse** :
```json
{
  "message": "Task deleted successfully"
}
```

### 8. Récupérer les statistiques du dashboard

```bash
curl https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/tasks/stats/dashboard
```

**Réponse** :
```json
{
  "total_tasks": 5,
  "pending_tasks": 3,
  "in_progress_tasks": 1,
  "completed_tasks": 0,
  "overdue_tasks": 1,
  "tasks_by_category": {
    "Dev": 2,
    "SEO": 1,
    "Marketing": 1,
    "Autre": 1
  },
  "recent_tasks": [ /* 10 dernières tâches */ ]
}
```

---

## 📥 Import API

### 1. Analyser un texte et extraire les tâches

```bash
curl -X POST https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/import \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Bonjour Alice, peux-tu corriger le bug de la page de paiement avant demain 17h ? C'\''est urgent ! Merci, Bob"
  }'
```

**Réponse** :
```json
{
  "extracted_tasks": [
    {
      "title": "Corriger le bug de la page de paiement",
      "description": "Bonjour Alice, peux-tu corriger le bug de la page de paiement avant demain 17h ? C'est urgent ! Merci, Bob",
      "deadline": null,
      "category": "Dev",
      "owner": null,
      "owner_id": null,
      "priority": "urgent",
      "source_text": "Bonjour Alice, peux-tu corriger le bug de la page de paiement avant demain 17h ? C'est urgent ! Merci, Bob"
    }
  ],
  "count": 1,
  "source_text": "Bonjour Alice, peux-tu corriger le bug de la page de paiement avant demain 17h ? C'est urgent ! Merci, Bob"
}
```

### 2. Confirmer et créer les tâches extraites

```bash
curl -X POST https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/import/confirm \
  -H "Content-Type: application/json" \
  -d '{
    "tasks": [
      {
        "title": "Corriger le bug de la page de paiement",
        "description": "Bug urgent à corriger avant demain 17h",
        "deadline": "2025-11-20 17:00:00",
        "category": "Dev",
        "owner_id": 1,
        "priority": "urgent",
        "source_text": "Email de Bob"
      }
    ]
  }'
```

**Réponse** :
```json
{
  "message": "1 task(s) created successfully",
  "tasks": [
    {
      "id": 7,
      "title": "Corriger le bug de la page de paiement",
      "description": "Bug urgent à corriger avant demain 17h",
      "source_text": "Email de Bob",
      "deadline": "2025-11-20 17:00:00",
      "category": "Dev",
      "owner_id": 1,
      "status": "pending",
      "priority": "urgent",
      "created_at": "2025-11-19 13:45:00",
      "updated_at": "2025-11-19 13:45:00",
      "owner_name": "Alice Martin",
      "owner_email": "alice@taskflow.ai",
      "team_name": "Développement"
    }
  ]
}
```

---

## 🔔 Reminders API

### 1. Récupérer toutes les relances

```bash
curl https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/reminders
```

### 2. Filtrer les relances par statut

```bash
curl "https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/reminders?status=pending"
```

### 3. Récupérer les tâches nécessitant une relance

```bash
curl https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/reminders/pending-tasks
```

**Réponse** :
```json
[
  {
    "id": 5,
    "title": "Analyser les métriques du mois",
    "description": "Préparer le rapport mensuel pour la direction",
    "source_text": "Réunion: Emma doit présenter les métriques lundi prochain.",
    "deadline": "2025-11-18 12:05:20",
    "category": "Autre",
    "owner_id": 5,
    "status": "overdue",
    "priority": "high",
    "created_at": "2025-11-19 12:05:20",
    "updated_at": "2025-11-19 12:05:20",
    "owner_name": "Emma Bernard",
    "owner_email": "emma@taskflow.ai",
    "team_name": "Direction",
    "recent_reminders_count": 0
  }
]
```

### 4. Générer une relance pour une tâche

```bash
curl -X POST https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/reminders/generate \
  -H "Content-Type: application/json" \
  -d '{
    "task_id": 5
  }'
```

**Réponse** :
```json
{
  "id": 3,
  "task_id": 5,
  "text": "Bonjour Emma Bernard,\n\nJe me permets de te relancer concernant la tâche \"Analyser les métriques du mois\" qui était attendue pour le 18/11/2025. Peux-tu nous donner une mise à jour sur l'avancement ?\n\nSi tu as besoin d'aide ou de ressources, n'hésite pas à nous solliciter.\n\nMerci !",
  "status": "pending",
  "created_at": "2025-11-19 14:00:00",
  "sent_at": null,
  "task_title": "Analyser les métriques du mois",
  "owner_name": "Emma Bernard"
}
```

### 5. Marquer une relance comme envoyée

```bash
curl -X POST https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/reminders/3/send
```

**Réponse** :
```json
{
  "id": 3,
  "task_id": 5,
  "text": "Bonjour Emma Bernard...",
  "status": "sent",
  "created_at": "2025-11-19 14:00:00",
  "sent_at": "2025-11-19 14:05:00",
  "task_title": "Analyser les métriques du mois",
  "owner_name": "Emma Bernard"
}
```

### 6. Supprimer une relance

```bash
curl -X DELETE https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/reminders/3
```

---

## 👥 Teams API

### 1. Récupérer toutes les équipes

```bash
curl https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/teams
```

**Réponse** :
```json
[
  {
    "id": 1,
    "name": "Développement",
    "created_at": "2025-11-19 12:05:20",
    "member_count": 2
  },
  {
    "id": 2,
    "name": "Marketing",
    "created_at": "2025-11-19 12:05:20",
    "member_count": 1
  }
]
```

### 2. Récupérer une équipe spécifique

```bash
curl https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/teams/1
```

### 3. Récupérer les membres d'une équipe

```bash
curl https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/teams/1/members
```

**Réponse** :
```json
[
  {
    "id": 1,
    "name": "Alice Martin",
    "email": "alice@taskflow.ai",
    "team_id": 1,
    "created_at": "2025-11-19 12:05:20",
    "team_name": "Développement"
  },
  {
    "id": 2,
    "name": "Bob Dupont",
    "email": "bob@taskflow.ai",
    "team_id": 1,
    "created_at": "2025-11-19 12:05:20",
    "team_name": "Développement"
  }
]
```

### 4. Récupérer les tâches d'une équipe

```bash
curl https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/teams/1/tasks
```

### 5. Créer une nouvelle équipe

```bash
curl -X POST https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/teams \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Support Client"
  }'
```

### 6. Récupérer tous les utilisateurs

```bash
curl https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/teams/users/all
```

**Réponse** :
```json
[
  {
    "id": 1,
    "name": "Alice Martin",
    "email": "alice@taskflow.ai",
    "team_id": 1,
    "created_at": "2025-11-19 12:05:20",
    "team_name": "Développement"
  },
  {
    "id": 2,
    "name": "Bob Dupont",
    "email": "bob@taskflow.ai",
    "team_id": 1,
    "created_at": "2025-11-19 12:05:20",
    "team_name": "Développement"
  }
]
```

### 7. Créer un nouvel utilisateur

```bash
curl -X POST https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/teams/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "François Dubois",
    "email": "francois@taskflow.ai",
    "team_id": 1
  }'
```

### 8. Modifier un utilisateur

```bash
curl -X PUT https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/teams/users/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Martin",
    "email": "alice.martin@taskflow.ai",
    "team_id": 2
  }'
```

---

## 🏥 Health Check

### Vérifier que l'API est en ligne

```bash
curl https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/health
```

**Réponse** :
```json
{
  "status": "ok",
  "timestamp": "2025-11-19T14:30:00.000Z"
}
```

---

## 📝 Notes

### Headers Recommandés

Toutes les requêtes POST/PUT/DELETE doivent inclure :
```bash
-H "Content-Type: application/json"
```

### Gestion des Erreurs

**404 - Not Found** :
```json
{
  "error": "Task not found"
}
```

**400 - Bad Request** :
```json
{
  "error": "Title is required"
}
```

**500 - Internal Server Error** :
```json
{
  "error": "Failed to create task",
  "details": "Database error message"
}
```

### CORS

L'API active CORS pour tous les domaines. Vous pouvez faire des requêtes depuis n'importe quel frontend.

### Rate Limiting

Aucune limite en développement. En production sur Cloudflare, les limites du plan gratuit s'appliquent :
- Workers : 100k requêtes/jour
- D1 reads : 5M lignes/jour
- D1 writes : 100k lignes/jour

---

## 🧪 Test Rapide avec JavaScript

```javascript
// Récupérer toutes les tâches
fetch('https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/tasks')
  .then(res => res.json())
  .then(tasks => console.log('Tâches:', tasks))

// Créer une tâche
fetch('https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/tasks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'Ma nouvelle tâche',
    category: 'Dev',
    priority: 'high',
    status: 'pending'
  })
})
  .then(res => res.json())
  .then(task => console.log('Tâche créée:', task))

// Analyser un texte
fetch('https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/import', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    text: 'Alice doit corriger le bug urgent avant demain'
  })
})
  .then(res => res.json())
  .then(result => console.log('Tâches extraites:', result))
```

---

**Happy coding! 🚀**
