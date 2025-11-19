# TaskFlow AI 🚀

Une plateforme intelligente de gestion de tâches qui centralise vos emails, messages Slack et réunions, avec extraction automatique par IA.

## 🎯 Objectif

TaskFlow AI centralise toutes vos tâches issues de :
- 📧 Emails Gmail
- 💬 Messages Slack  
- 🎤 Réunions transcrites

L'IA intégrée extrait automatiquement :
- ✅ Les actions à faire
- 📅 Les deadlines
- 👤 Les responsables
- 🏷️ Les catégories (Dev / SEO / Marketing / Autre)

## 🌐 URLs

### Développement Local
- **Application**: https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai
- **API Health**: https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/health

### Production (après déploiement Cloudflare)
- À déployer avec : `npm run deploy:prod`

## ✨ Fonctionnalités Complètes

### 📊 Dashboard
- **Statistiques en temps réel** : Total des tâches par statut (À faire, En cours, Terminées, En retard)
- **Vue par catégorie** : Distribution des tâches (Dev, SEO, Marketing, Autre)
- **Alertes intelligentes** : Tâches en retard et relances à faire
- **Filtres par équipe** : Vue par équipe de développement
- **Tâches récentes** : Liste des 10 dernières tâches créées

### 📋 Gestion des Tâches
- **Liste complète** avec filtres avancés (statut, catégorie, priorité)
- **Vue détaillée** : Description, message source, deadline, responsable, catégorie
- **CRUD complet** : Créer, lire, modifier, supprimer des tâches
- **États de tâches** : pending, in_progress, completed, overdue
- **Niveaux de priorité** : low, medium, high, urgent
- **Assignation** : Attribution aux membres de l'équipe

### 📥 Import Intelligent
- **Analyse automatique** : Coller un texte brut (email/message/transcription)
- **Extraction IA** :
  - Tâches avec titres clairs
  - Deadlines implicites ou explicites
  - Détection du responsable
  - Catégorisation automatique (Dev / SEO / Marketing / Autre)
  - Niveau de priorité
- **Prévisualisation** : Vérifier les tâches extraites avant création
- **Création en masse** : Confirmer et créer toutes les tâches en un clic

### 🔔 Relances Automatiques
- **Détection intelligente** : Tâches nécessitant une relance (en retard ou deadline proche)
- **Génération IA** : Messages de relance personnalisés et professionnels
- **Historique** : Suivi de toutes les relances envoyées
- **Statut** : En attente / Envoyée
- **Simulation d'envoi** : Bouton "Envoyer" (démo)

### 👥 Gestion des Équipes
- **Liste des équipes** : Développement, Marketing, SEO, Direction
- **Membres par équipe** : Nom, email, équipe
- **Tâches par équipe** : Vue filtrée des tâches d'une équipe
- **Vue détaillée** : Membres et tâches d'une équipe spécifique

## 🏗️ Architecture Technique

### Stack Technologique
- **Backend** : Hono (framework léger pour Cloudflare Workers)
- **Base de données** : Cloudflare D1 (SQLite distribué)
- **Frontend** : HTML/CSS/JavaScript vanilla + Tailwind CSS
- **IA** : Cloudflare Workers AI (Llama 3.1 8B)
- **Déploiement** : Cloudflare Pages

### Structure de la Base de Données

```sql
-- Teams (équipes)
teams (id, name, created_at)

-- Users (utilisateurs)
users (id, name, email, team_id, created_at)

-- Tasks (tâches)
tasks (
  id, title, description, source_text, 
  deadline, category, owner_id, status, priority,
  created_at, updated_at
)

-- Reminders (relances)
reminders (
  id, task_id, text, status, 
  created_at, sent_at
)
```

### API Endpoints

#### Tâches
- `GET /api/tasks` - Liste toutes les tâches (avec filtres)
- `GET /api/tasks/:id` - Détails d'une tâche
- `POST /api/tasks` - Créer une tâche
- `PUT /api/tasks/:id` - Modifier une tâche
- `DELETE /api/tasks/:id` - Supprimer une tâche
- `GET /api/tasks/stats/dashboard` - Statistiques du dashboard

#### Import IA
- `POST /api/import` - Analyser un texte et extraire les tâches
- `POST /api/import/confirm` - Confirmer et créer les tâches extraites

#### Relances
- `GET /api/reminders` - Liste des relances
- `GET /api/reminders/pending-tasks` - Tâches nécessitant une relance
- `POST /api/reminders/generate` - Générer une relance IA
- `POST /api/reminders/:id/send` - Marquer une relance comme envoyée
- `DELETE /api/reminders/:id` - Supprimer une relance

#### Équipes
- `GET /api/teams` - Liste des équipes
- `GET /api/teams/:id` - Détails d'une équipe
- `GET /api/teams/:id/members` - Membres d'une équipe
- `GET /api/teams/:id/tasks` - Tâches d'une équipe
- `POST /api/teams` - Créer une équipe
- `GET /api/teams/users/all` - Liste tous les utilisateurs
- `POST /api/teams/users` - Créer un utilisateur
- `PUT /api/teams/users/:id` - Modifier un utilisateur

## 🚀 Guide de Démarrage

### Prérequis
- Node.js 18+ installé
- npm ou yarn

### Installation

```bash
# Cloner le projet
git clone <repo-url>
cd webapp

# Installer les dépendances
npm install

# Initialiser la base de données locale
npm run db:migrate:local

# Insérer les données de démonstration
npm run db:seed
```

### Développement Local

```bash
# Démarrer le serveur de développement
npm run dev

# L'application sera accessible sur http://localhost:3000
```

**Note** : En développement local, l'IA utilise un mode fallback (extraction basique). L'IA complète est disponible en production sur Cloudflare.

### Déploiement en Production

```bash
# Build le projet
npm run build

# Déployer sur Cloudflare Pages
npm run deploy:prod
```

## 📱 Interface Utilisateur

### Design System
- **Couleurs** : Noir (#0A0A0A), Bleu (#0066FF), Cyan (#00D4FF)
- **Style** : Design minimaliste inspiré de Linear.app
- **Layout** : Sidebar fixe + contenu principal responsive
- **Composants** : Cards avec effets hover, badges colorés, modales

### Navigation
- Dashboard : Vue d'ensemble et statistiques
- Tâches : Gestion complète des tâches
- Import : Analyse IA de textes
- Relances : Génération automatique de rappels
- Équipes : Gestion des membres et équipes

## 🧪 Données de Démonstration

L'application est pré-remplie avec :
- **4 équipes** : Développement, Marketing, SEO, Direction
- **5 utilisateurs** : Alice Martin, Bob Dupont, Clara Benoit, David Leroy, Emma Bernard
- **5 tâches** : Couvrant différents statuts, priorités et catégories
- **2 relances** : Exemples de messages générés

## 🔧 Scripts Disponibles

```bash
npm run dev              # Serveur de développement
npm run build            # Build pour production
npm run deploy:prod      # Déployer sur Cloudflare Pages
npm run db:migrate:local # Appliquer les migrations localement
npm run db:migrate:prod  # Appliquer les migrations en production
npm run db:seed          # Insérer les données de test
npm run db:reset         # Réinitialiser la base de données locale
npm run clean-port       # Libérer le port 3000
npm run test             # Tester l'API locale
```

## 📈 Workflow Utilisateur

1. **Importer un message** : L'utilisateur colle un email, message Slack ou transcription
2. **Extraction IA** : L'IA analyse le texte et extrait automatiquement les tâches
3. **Validation** : L'utilisateur vérifie les tâches extraites
4. **Création** : Les tâches sont créées et apparaissent dans la liste
5. **Suivi** : Le dashboard affiche les alertes pour les tâches en retard
6. **Relance** : Génération automatique de messages de rappel professionnels
7. **Envoi** : L'utilisateur valide et envoie les relances

## 🎨 Captures d'écran

### Dashboard
- Vue d'ensemble avec statistiques
- Tâches récentes
- Distribution par catégorie

### Page Tâches
- Liste complète avec filtres
- Vue détaillée d'une tâche
- Formulaire de création

### Import Messages
- Zone de texte pour coller le contenu
- Prévisualisation des tâches extraites
- Confirmation en un clic

### Relances
- Tâches nécessitant une relance
- Messages générés automatiquement
- Historique des envois

## 🔐 Sécurité

- **Validation des entrées** : Tous les champs sont validés côté serveur
- **Échappement SQL** : Utilisation de requêtes paramétrées (prepared statements)
- **CORS activé** : Pour permettre les appels API cross-origin
- **Pas de données sensibles** : L'application de démo ne contient pas de vraies données

## 🚧 Améliorations Futures

- [ ] Intégration Gmail API réelle
- [ ] Intégration Slack API réelle
- [ ] Transcription automatique de réunions (Speech-to-Text)
- [ ] Notifications en temps réel
- [ ] Export des tâches (CSV, PDF)
- [ ] Graphiques et analytics avancés
- [ ] Mode sombre/clair
- [ ] Application mobile (React Native)
- [ ] Intégration calendrier (Google Calendar, Outlook)

## 📝 Licence

MIT

## 👨‍💻 Auteur

Créé avec ❤️ pour la gestion intelligente de tâches

---

**Note importante** : Cette application est un MVP fonctionnel. En production, l'IA Cloudflare Workers AI est utilisée pour l'extraction de tâches et la génération de relances. En développement local, un système fallback est utilisé.
