# Guide de Test - TaskFlow AI

## 🧪 Comment tester l'application

### 1. Accéder à l'Application

**URL de l'application** : https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai

### 2. Tester le Dashboard

1. Ouvrir l'application (page par défaut)
2. Vérifier les statistiques affichées :
   - Total : 5 tâches
   - À faire : 3 tâches
   - En cours : 1 tâche
   - Terminées : 0
   - En retard : 1 tâche

3. Vérifier la répartition par catégorie :
   - Dev : 2
   - SEO : 1
   - Marketing : 1
   - Autre : 1

4. Cliquer sur une tâche récente pour voir les détails

### 3. Tester la Gestion des Tâches

#### a) Consulter la liste des tâches
1. Cliquer sur "Tâches" dans le menu
2. Vérifier que 5 tâches s'affichent
3. Cliquer sur une tâche pour voir les détails complets

#### b) Filtrer les tâches
1. Utiliser le filtre "Statut" : Sélectionner "En retard"
   - Devrait afficher 1 tâche (Analyser les métriques du mois)
2. Utiliser le filtre "Catégorie" : Sélectionner "Dev"
   - Devrait afficher 2 tâches
3. Utiliser le filtre "Priorité" : Sélectionner "Urgent"
   - Devrait afficher 1 tâche (Bug de connexion)
4. Cliquer sur "Réinitialiser" pour voir toutes les tâches

#### c) Créer une nouvelle tâche
1. Cliquer sur "Nouvelle tâche"
2. Remplir le formulaire :
   - Titre : "Tester TaskFlow AI"
   - Description : "Vérifier toutes les fonctionnalités"
   - Catégorie : Dev
   - Priorité : Haute
   - Responsable : Alice Martin
   - Deadline : Aujourd'hui
3. Cliquer sur "Créer"
4. Vérifier que la tâche apparaît dans la liste

#### d) Modifier le statut d'une tâche
1. Cliquer sur une tâche
2. Cliquer sur "Modifier statut"
3. Entrer un nouveau statut : `completed`
4. Vérifier que le badge de statut est mis à jour

#### e) Générer une relance
1. Cliquer sur une tâche
2. Cliquer sur "Générer relance"
3. Vérifier la redirection vers la page Relances

### 4. Tester l'Import Intelligent

#### a) Importer un email de démonstration
1. Cliquer sur "Import" dans le menu
2. Coller ce texte dans la zone de texte :

```
Bonjour l'équipe,

Suite à notre réunion d'hier, voici les actions à prendre :

1. Alice doit corriger le bug de paiement urgent pour demain 17h
2. Bob va créer la page de landing pour la nouvelle feature, deadline vendredi
3. Il faut que quelqu'un optimise les images du site pour le SEO cette semaine

Merci,
David
```

3. Cliquer sur "Analyser avec l'IA"
4. Vérifier que les tâches sont extraites (mode fallback en local)
5. Vérifier la détection de :
   - Catégorie automatique
   - Priorité selon les mots-clés
6. Cliquer sur "Confirmer et créer les tâches"
7. Vérifier que les tâches apparaissent dans la liste

#### b) Importer une transcription de réunion
1. Coller ce texte :

```
Transcription réunion équipe Marketing - 19/11/2025

Clara : On doit absolument lancer la campagne newsletter avant vendredi
David : D'accord, je peux t'aider avec le SEO de la landing page
Clara : Super ! Il faut aussi que quelqu'un prépare les visuels pour les réseaux sociaux
Bob : Je m'en occupe, je vais créer les templates cette semaine
```

2. Analyser et confirmer
3. Vérifier que les tâches Marketing sont créées

### 5. Tester les Relances

#### a) Voir les tâches nécessitant une relance
1. Cliquer sur "Relances" dans le menu
2. Vérifier la section "Tâches nécessitant une relance"
3. Devrait afficher au moins 1 tâche en retard

#### b) Générer une relance automatique
1. Cliquer sur "Générer relance" pour une tâche
2. Attendre la génération (message par défaut en local)
3. Vérifier que la relance apparaît dans l'historique

#### c) Envoyer une relance (simulation)
1. Dans l'historique, trouver une relance "En attente"
2. Lire le message généré
3. Cliquer sur "Envoyer"
4. Confirmer
5. Vérifier que le statut passe à "Envoyée" avec la date

### 6. Tester la Gestion des Équipes

#### a) Voir toutes les équipes
1. Cliquer sur "Équipes" dans le menu
2. Vérifier que 4 équipes s'affichent :
   - Développement
   - Marketing
   - SEO
   - Direction

#### b) Voir les détails d'une équipe
1. Cliquer sur "Développement"
2. Vérifier la liste des membres (Alice Martin, Bob Dupont)
3. Vérifier les tâches assignées à cette équipe
4. Cliquer sur une tâche pour voir ses détails
5. Fermer la modale

#### c) Voir tous les utilisateurs
1. Scroller vers le bas
2. Vérifier que 5 utilisateurs sont listés avec leur email et équipe

### 7. Tests API

#### a) Tester le endpoint health
```bash
curl https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/health
```
Devrait retourner : `{"status":"ok","timestamp":"..."}`

#### b) Récupérer les tâches
```bash
curl https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/tasks
```
Devrait retourner un JSON avec la liste des tâches

#### c) Récupérer les stats
```bash
curl https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/tasks/stats/dashboard
```
Devrait retourner les statistiques du dashboard

#### d) Récupérer les équipes
```bash
curl https://3000-ivatwn6fx5wmaeolhdp8d-c81df28e.sandbox.novita.ai/api/teams
```
Devrait retourner la liste des équipes

### 8. Scénario Complet

**Workflow de A à Z** :

1. **Dashboard** : Voir qu'il y a 1 tâche en retard
2. **Import** : Coller un email avec 3 nouvelles tâches urgentes
3. **Analyse IA** : Vérifier l'extraction automatique
4. **Confirmation** : Créer les 3 tâches
5. **Tâches** : Filtrer par "Urgent" et voir les nouvelles tâches
6. **Détails** : Cliquer sur une tâche et voir tous les détails
7. **Relance** : Générer une relance pour la tâche en retard
8. **Historique** : Voir la relance générée avec le message
9. **Envoi** : Marquer la relance comme envoyée
10. **Équipes** : Voir quelle équipe a le plus de tâches
11. **Dashboard** : Retour au dashboard pour voir les stats mises à jour

### 9. Points à Vérifier

✅ **Interface** :
- Design noir/blanc/bleu cohérent
- Navigation fluide entre les pages
- Sidebar toujours visible
- Modales qui s'ouvrent et se ferment correctement
- Badges colorés par catégorie et statut
- Responsive design

✅ **Fonctionnalités** :
- Création de tâches
- Modification de tâches
- Filtres fonctionnels
- Import et analyse de texte
- Génération de relances
- Affichage des équipes et membres

✅ **API** :
- Tous les endpoints répondent
- Données cohérentes
- Pas d'erreurs 500
- Temps de réponse rapide

### 10. Bugs Connus / Limitations

⚠️ **En développement local** :
- L'IA utilise un mode fallback (extraction simple par mots-clés)
- Les dates/deadlines ne sont pas extraites automatiquement
- Les responsables ne sont pas automatiquement assignés

✅ **En production Cloudflare** :
- L'IA Llama 3.1 8B est utilisée pour l'extraction complète
- Détection intelligente des deadlines implicites
- Matching des responsables avec les utilisateurs
- Génération de messages de relance personnalisés

### 11. Support

Pour toute question ou problème :
1. Vérifier les logs PM2 : `pm2 logs taskflow-ai`
2. Consulter le README.md
3. Vérifier que le serveur est bien démarré sur le port 3000

---

**Bon test ! 🎉**
