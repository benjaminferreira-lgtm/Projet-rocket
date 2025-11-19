-- Insert demo teams
INSERT OR IGNORE INTO teams (id, name) VALUES 
  (1, 'Développement'),
  (2, 'Marketing'),
  (3, 'SEO'),
  (4, 'Direction');

-- Insert demo users
INSERT OR IGNORE INTO users (id, name, email, team_id) VALUES 
  (1, 'Alice Martin', 'alice@taskflow.ai', 1),
  (2, 'Bob Dupont', 'bob@taskflow.ai', 1),
  (3, 'Clara Benoit', 'clara@taskflow.ai', 2),
  (4, 'David Leroy', 'david@taskflow.ai', 3),
  (5, 'Emma Bernard', 'emma@taskflow.ai', 4);

-- Insert demo tasks
INSERT OR IGNORE INTO tasks (id, title, description, source_text, deadline, category, owner_id, status, priority) VALUES 
  (1, 'Corriger le bug de connexion', 'Bug critique empêchant les utilisateurs de se connecter', 'Email de Alice: Le formulaire de connexion ne fonctionne plus depuis hier. Urgent à corriger!', datetime('now', '+1 day'), 'Dev', 1, 'in_progress', 'urgent'),
  (2, 'Optimiser le SEO de la page d''accueil', 'Améliorer les meta tags et le contenu', 'Réunion SEO: Il faut retravailler la page d''accueil pour mieux ranker. Deadline vendredi.', datetime('now', '+3 days'), 'SEO', 4, 'pending', 'high'),
  (3, 'Créer la campagne newsletter', 'Préparer la newsletter mensuelle avec les dernières features', 'Slack Clara: N''oublie pas la newsletter pour la fin de la semaine!', datetime('now', '+2 days'), 'Marketing', 3, 'pending', 'medium'),
  (4, 'Mettre à jour la documentation API', 'Ajouter les nouveaux endpoints dans la doc', 'Email Bob: La doc API doit être à jour avant le prochain sprint.', datetime('now', '+5 days'), 'Dev', 2, 'pending', 'low'),
  (5, 'Analyser les métriques du mois', 'Préparer le rapport mensuel pour la direction', 'Réunion: Emma doit présenter les métriques lundi prochain.', datetime('now', '-1 day'), 'Autre', 5, 'overdue', 'high');

-- Insert demo reminders
INSERT OR IGNORE INTO reminders (task_id, text, status) VALUES 
  (5, 'Bonjour Emma,\n\nJe me permets de te relancer concernant l''analyse des métriques du mois qui était attendue hier. Peux-tu nous donner une estimation pour la livraison?\n\nMerci!', 'pending'),
  (2, 'Bonjour David,\n\nPetit rappel concernant l''optimisation SEO de la page d''accueil, deadline dans 3 jours. Est-ce que tu as besoin d''aide?\n\nBonne journée!', 'pending');
