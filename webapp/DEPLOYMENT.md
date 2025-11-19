# Guide de Déploiement Cloudflare Pages

## 📦 Prérequis

1. Compte Cloudflare (gratuit)
2. API Token Cloudflare avec permissions :
   - D1 Database
   - Pages
   - Workers AI

## 🚀 Étapes de Déploiement

### 1. Créer la Base de Données D1 en Production

```bash
# Se connecter à Cloudflare (si nécessaire)
npx wrangler login

# Créer la base de données D1
npx wrangler d1 create taskflow-production
```

**Important** : Copier le `database_id` retourné et le mettre dans `wrangler.jsonc` :

```jsonc
{
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "taskflow-production",
      "database_id": "VOTRE_DATABASE_ID_ICI"  // ⬅️ Remplacer ici
    }
  ]
}
```

### 2. Appliquer les Migrations en Production

```bash
# Appliquer le schéma de base de données
npm run db:migrate:prod
```

### 3. Insérer les Données de Démonstration (Optionnel)

```bash
# Créer les données de démo en production
npx wrangler d1 execute taskflow-production --file=./seed.sql
```

### 4. Build du Projet

```bash
# Compiler l'application
npm run build
```

Vérifier que le dossier `dist/` contient :
- `_worker.js` (application Hono compilée)
- `_routes.json` (configuration des routes)
- Fichiers statiques (si applicable)

### 5. Créer le Projet Cloudflare Pages

```bash
# Créer le projet (une seule fois)
npx wrangler pages project create taskflow-ai \
  --production-branch main \
  --compatibility-date 2025-11-19
```

### 6. Déployer sur Cloudflare Pages

```bash
# Déployer l'application
npm run deploy:prod

# Ou manuellement :
npx wrangler pages deploy dist --project-name taskflow-ai
```

Vous recevrez deux URLs :
- **Production** : `https://taskflow-ai.pages.dev`
- **Branch** : `https://main.taskflow-ai.pages.dev`

### 7. Configurer les Bindings (Important !)

Dans le dashboard Cloudflare Pages (`dash.cloudflare.com`) :

1. Aller dans **Workers & Pages** → **taskflow-ai**
2. **Settings** → **Functions**
3. Ajouter les bindings :
   - **D1 Database** : `DB` → Sélectionner `taskflow-production`
   - **Workers AI** : `AI` → Activer Workers AI

4. **Save** et redéployer si nécessaire

### 8. Tester le Déploiement

```bash
# Tester l'API health
curl https://taskflow-ai.pages.dev/api/health

# Tester les tâches
curl https://taskflow-ai.pages.dev/api/tasks

# Tester les stats
curl https://taskflow-ai.pages.dev/api/tasks/stats/dashboard
```

## 🔧 Configuration Avancée

### Variables d'Environnement (Optionnel)

Si vous avez besoin de secrets (API keys externes, etc.) :

```bash
# Ajouter un secret
npx wrangler pages secret put API_KEY --project-name taskflow-ai

# Lister les secrets
npx wrangler pages secret list --project-name taskflow-ai
```

### Domaine Personnalisé

Pour utiliser votre propre domaine :

```bash
# Ajouter un domaine
npx wrangler pages domain add taskflow.votredomaine.com --project-name taskflow-ai
```

Puis configurer les DNS records dans Cloudflare :
- Type : `CNAME`
- Name : `taskflow`
- Target : `taskflow-ai.pages.dev`

## 📊 Monitoring

### Logs en Temps Réel

```bash
# Voir les logs de production
npx wrangler pages deployment tail --project-name taskflow-ai
```

### Métriques Cloudflare

Dans le dashboard Cloudflare :
1. **Workers & Pages** → **taskflow-ai**
2. **Analytics** : Voir les requêtes, latence, erreurs
3. **Logs** : Stream des logs en temps réel

## 🔄 Mises à Jour

Pour déployer une nouvelle version :

```bash
# 1. Faire vos modifications
git add .
git commit -m "feat: nouvelle fonctionnalité"

# 2. Build
npm run build

# 3. Déployer
npm run deploy:prod
```

Le déploiement est instantané (< 1 minute) !

## 🗄️ Gestion de la Base de Données

### Exécuter des Requêtes

```bash
# Mode interactif
npx wrangler d1 execute taskflow-production

# Exécuter un fichier SQL
npx wrangler d1 execute taskflow-production --file=./script.sql

# Requête unique
npx wrangler d1 execute taskflow-production --command="SELECT COUNT(*) FROM tasks"
```

### Backup de la Base de Données

```bash
# Export de toutes les données
npx wrangler d1 execute taskflow-production --command="SELECT * FROM tasks" > backup_tasks.json
npx wrangler d1 execute taskflow-production --command="SELECT * FROM users" > backup_users.json
npx wrangler d1 execute taskflow-production --command="SELECT * FROM teams" > backup_teams.json
```

### Nouvelle Migration

```bash
# 1. Créer un nouveau fichier de migration
# migrations/0002_add_tags.sql

# 2. Appliquer en local pour tester
npm run db:migrate:local

# 3. Appliquer en production
npm run db:migrate:prod
```

## 🚨 Dépannage

### Erreur : "Database not found"

Solution :
1. Vérifier que `database_id` dans `wrangler.jsonc` est correct
2. Vérifier que la base existe : `npx wrangler d1 list`
3. Re-créer si nécessaire : `npx wrangler d1 create taskflow-production`

### Erreur : "AI binding not found"

Solution :
1. Vérifier dans le dashboard Cloudflare Pages
2. Settings → Functions → Bindings
3. Ajouter le binding `AI` avec Workers AI

### Erreur : "Route not found"

Solution :
1. Vérifier que `_routes.json` existe dans `dist/`
2. Rebuild : `npm run build`
3. Redéployer : `npm run deploy:prod`

### Les modifications ne sont pas visibles

Solution :
1. Vider le cache Cloudflare :
   - Dashboard → Cache → Purge Everything
2. Forcer le rafraîchissement : `Ctrl + Shift + R` (ou `Cmd + Shift + R`)

## 💰 Coûts

### Plan Gratuit Cloudflare
- **Pages** : Illimité
- **D1 Database** : 
  - 5 GB de stockage
  - 5 millions de lignes lues/jour
  - 100k lignes écrites/jour
- **Workers AI** :
  - 10k requêtes/jour gratuites
  - Puis ~$0.01 pour 1000 requêtes

Pour TaskFlow AI (utilisation normale) : **Entièrement gratuit** ! 🎉

### Limites à Surveiller
- Requêtes AI : 10k/jour
- Écritures DB : 100k/jour
- Workers invocations : 100k/jour

Voir l'usage dans le dashboard Cloudflare.

## 📈 Optimisations Production

### 1. Activer le Cache HTTP
Dans `src/index.tsx`, ajouter des headers :

```typescript
app.get('/api/tasks', async (c) => {
  // ... votre code
  c.header('Cache-Control', 'public, max-age=60') // Cache 1 minute
  return c.json(tasks)
})
```

### 2. Minifier le JavaScript
Le build Vite minifie automatiquement. Vérifier dans `vite.config.ts` :

```typescript
build: {
  minify: true,
  sourcemap: false
}
```

### 3. Activer Compression
Cloudflare compresse automatiquement (Brotli/Gzip). Rien à configurer !

### 4. Optimiser les Requêtes DB
- Utiliser des index (déjà fait dans les migrations)
- Limiter les JOINs inutiles
- Paginer les résultats pour les grandes listes

## 🔐 Sécurité

### Headers de Sécurité

Ajouter dans `src/index.tsx` :

```typescript
app.use('/*', async (c, next) => {
  c.header('X-Content-Type-Options', 'nosniff')
  c.header('X-Frame-Options', 'DENY')
  c.header('X-XSS-Protection', '1; mode=block')
  await next()
})
```

### Rate Limiting (Optionnel)

Pour protéger contre les abus, ajouter un middleware :

```typescript
import { rateLimiter } from 'hono-rate-limiter'

app.use('/api/*', rateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Max 100 requêtes
}))
```

## 📞 Support

- **Documentation Cloudflare** : https://developers.cloudflare.com/pages/
- **Community Discord** : https://discord.gg/cloudflaredev
- **Status Page** : https://www.cloudflarestatus.com/

---

**Bon déploiement ! 🚀**
