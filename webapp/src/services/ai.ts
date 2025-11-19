import type { Ai } from '@cloudflare/workers-types';
import type { ExtractedTask, AIAnalysisResult } from '../types';

/**
 * Service IA pour l'analyse de texte et l'extraction de tâches
 */
export class AIService {
  constructor(private ai: Ai | null) {}

  /**
   * Analyse un texte et extrait les tâches avec leurs métadonnées
   */
  async analyzeText(text: string): Promise<AIAnalysisResult> {
    const prompt = `Tu es un assistant IA expert en analyse de texte. Analyse le texte suivant et extrais TOUTES les tâches à faire mentionnées.

Pour chaque tâche, détermine :
1. **Titre** : Un titre court et clair (max 100 caractères)
2. **Description** : Une description détaillée de la tâche
3. **Deadline** : La date limite au format ISO (YYYY-MM-DD HH:MM:SS) si mentionnée, sinon null
4. **Catégorie** : Choisis parmi : Dev, SEO, Marketing, Autre
5. **Responsable** : Le nom de la personne responsable si mentionnée, sinon null
6. **Priorité** : Choisis parmi : low, medium, high, urgent (selon l'urgence du texte)

Texte à analyser :
"""
${text}
"""

Réponds UNIQUEMENT avec un JSON valide au format suivant (pas de markdown, pas d'explication) :
{
  "tasks": [
    {
      "title": "Titre de la tâche",
      "description": "Description détaillée",
      "deadline": "2025-11-25 17:00:00" ou null,
      "category": "Dev" | "SEO" | "Marketing" | "Autre",
      "owner": "Nom de la personne" ou null,
      "priority": "low" | "medium" | "high" | "urgent"
    }
  ]
}`;

    try {
      // Si l'IA n'est pas disponible (dev local), utiliser un extracteur simple
      if (!this.ai) {
        return this.simpleFallbackExtraction(text);
      }
      
      const response = await this.ai.run('@cf/meta/llama-3.1-8b-instruct', {
        prompt,
        max_tokens: 2000,
      }) as { response?: string };

      let jsonText = response.response || '{"tasks":[]}';
      
      // Nettoyer le texte pour extraire le JSON
      jsonText = jsonText.trim();
      
      // Retirer les blocs de code markdown si présents
      if (jsonText.includes('```')) {
        const match = jsonText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
        if (match) {
          jsonText = match[1].trim();
        }
      }
      
      // Parser le JSON
      const result = JSON.parse(jsonText) as { tasks: ExtractedTask[] };
      
      // Valider et normaliser les résultats
      const validatedTasks = result.tasks.map(task => ({
        title: task.title || 'Tâche sans titre',
        description: task.description || '',
        deadline: task.deadline || null,
        category: ['Dev', 'SEO', 'Marketing', 'Autre'].includes(task.category) 
          ? task.category 
          : 'Autre',
        owner: task.owner || null,
        priority: ['low', 'medium', 'high', 'urgent'].includes(task.priority)
          ? task.priority
          : 'medium'
      } as ExtractedTask));

      return {
        tasks: validatedTasks,
        source_text: text
      };
    } catch (error) {
      console.error('Erreur lors de l\'analyse IA:', error);
      
      // Fallback : créer une tâche générique si l'IA échoue
      return {
        tasks: [{
          title: 'Tâche importée',
          description: text.substring(0, 500),
          deadline: null,
          category: 'Autre',
          owner: null,
          priority: 'medium'
        }],
        source_text: text
      };
    }
  }

  /**
   * Extraction simple sans IA (fallback pour le développement local)
   */
  private simpleFallbackExtraction(text: string): AIAnalysisResult {
    // Extraire des mots-clés pour déterminer la catégorie
    const lowerText = text.toLowerCase();
    let category: 'Dev' | 'SEO' | 'Marketing' | 'Autre' = 'Autre';
    
    if (lowerText.includes('dev') || lowerText.includes('code') || lowerText.includes('bug') || 
        lowerText.includes('api') || lowerText.includes('feature')) {
      category = 'Dev';
    } else if (lowerText.includes('seo') || lowerText.includes('référencement') || 
               lowerText.includes('google') || lowerText.includes('ranking')) {
      category = 'SEO';
    } else if (lowerText.includes('marketing') || lowerText.includes('campagne') || 
               lowerText.includes('newsletter') || lowerText.includes('social')) {
      category = 'Marketing';
    }
    
    // Déterminer la priorité basée sur les mots-clés
    let priority: 'low' | 'medium' | 'high' | 'urgent' = 'medium';
    if (lowerText.includes('urgent') || lowerText.includes('asap') || lowerText.includes('immédiat')) {
      priority = 'urgent';
    } else if (lowerText.includes('important') || lowerText.includes('prioritaire')) {
      priority = 'high';
    }
    
    // Créer une tâche générique
    return {
      tasks: [{
        title: 'Tâche importée (analyse IA non disponible en local)',
        description: text.length > 500 ? text.substring(0, 500) + '...' : text,
        deadline: null,
        category,
        owner: null,
        priority
      }],
      source_text: text
    };
  }

  /**
   * Génère un message de relance pour une tâche
   */
  async generateReminder(task: { 
    title: string; 
    description?: string; 
    deadline?: string; 
    owner_name?: string 
  }): Promise<string> {
    const ownerName = task.owner_name || 'l\'équipe';
    const deadlineText = task.deadline 
      ? `qui était attendue pour le ${new Date(task.deadline).toLocaleDateString('fr-FR')}`
      : '';

    const prompt = `Génère un message de relance professionnel et courtois pour la tâche suivante.

Tâche : ${task.title}
${task.description ? `Description : ${task.description}` : ''}
Responsable : ${ownerName}
${deadlineText}

Le message doit :
- Être poli et professionnel
- Mentionner la tâche clairement
- Demander une mise à jour sur l'avancement
- Proposer de l'aide si nécessaire
- Rester concis (3-5 phrases maximum)

Génère uniquement le message, sans signature ni formule d'appel.`;

    try {
      // Si l'IA n'est pas disponible, utiliser un message par défaut
      if (!this.ai) {
        return `Bonjour ${ownerName},\n\nJe me permets de te relancer concernant la tâche "${task.title}" ${deadlineText}. Peux-tu nous donner une mise à jour sur l'avancement ?\n\nSi tu as besoin d'aide ou de ressources, n'hésite pas à nous solliciter.\n\nMerci !`;
      }
      
      const response = await this.ai.run('@cf/meta/llama-3.1-8b-instruct', {
        prompt,
        max_tokens: 500,
      }) as { response?: string };

      let message = response.response || '';
      message = message.trim();
      
      // Si le message est vide, générer un message par défaut
      if (!message) {
        message = `Bonjour ${ownerName},\n\nJe me permets de te relancer concernant la tâche "${task.title}" ${deadlineText}. Peux-tu nous donner une mise à jour sur l'avancement ?\n\nSi tu as besoin d'aide ou de ressources, n'hésite pas à nous solliciter.\n\nMerci !`;
      }

      return message;
    } catch (error) {
      console.error('Erreur lors de la génération de relance:', error);
      
      // Message par défaut en cas d'erreur
      return `Bonjour ${ownerName},\n\nJe me permets de te relancer concernant la tâche "${task.title}" ${deadlineText}. Peux-tu nous donner une mise à jour sur l'avancement ?\n\nMerci !`;
    }
  }
}
