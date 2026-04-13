# Meeting Transcript Analyzer

Service HTTP qui analyse un transcript de réunion et retourne un JSON structuré contenant un résumé, des actions et des risques identifiés.

## Prérequis

- Node.js >= 18
- Une clé API Google Gemini (voir section ci-dessous)

## Obtenir une clé API Google Gemini

1. Aller sur [ai.google.dev](https://ai.google.dev/gemini-api/docs/api-key?hl=fr)
2. Se connecter avec un compte Google
3. Cliquer sur "Get API Key"
4. Créer une clé dans un nouveau projet
5. Copier la clé générée

Aucune carte bancaire n'est requise. Le free tier est suffisant pour tester le service.

## Installation

```bash
npm install
cp .env.example .env
```

Renseigner les variables dans `.env` :

```
GEMINI_API_KEY=votre_clé_ici
GEMINI_MODEL=gemini-3-flash-preview
PORT=8080
```

## Lancement

```bash
# Développement (hot reload)
npm run dev

# Production
npm run build
npm start
```

## Utilisation

```bash
curl -X POST http://localhost:8080/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"text": "Votre transcript de réunion ici..."}'
```

### Exemple de transcript

Vous pouvez tester avec ce transcript de réunion fictif :

```json
{
  "text": "Réunion projet refonte plateforme — 12 avril 2026\n\nPierre : Bon, on fait le point sur la refonte. Côté back, où on en est ?\n\nSarah : L'API de gestion des utilisateurs est terminée, les tests passent. Par contre, le module de facturation a pris du retard parce qu'on attend toujours les specs finales du service comptabilité.\n\nPierre : OK. C'est bloquant pour la mise en prod ?\n\nSarah : Si on n'a pas les specs d'ici mercredi, oui. On ne pourra pas tenir la date du 25 avril.\n\nThomas : Côté front, la nouvelle interface client est prête en staging. Il reste le tableau de bord admin. J'estime trois jours de travail.\n\nPierre : On peut le paralléliser avec autre chose ?\n\nThomas : Non, il y a une dépendance avec l'API de facturation justement. Tant que Sarah n'a pas fini, je suis bloqué sur certains écrans.\n\nMarie : Moi je voulais remonter un sujet sécurité. On utilise encore une version obsolète de la lib d'authentification. Il y a une CVE publiée la semaine dernière. Il faudrait migrer avant la mise en prod.\n\nPierre : C'est critique ?\n\nMarie : La faille permet une élévation de privilèges. Donc oui, on ne peut pas mettre en prod sans corriger ça.\n\nPierre : OK, Marie tu prends le sujet de la migration auth, deadline mercredi prochain. Sarah, tu relances le service compta demain matin. Thomas, tu continues le tableau de bord dès que l'API factu est dispo. On se revoit jeudi pour un point d'avancement."
}
```

### Réponse

```json
{
  "summary": "Résumé de la réunion",
  "actions": ["Action 1", "Action 2"],
  "risks": ["Risque 1"]
}
```

### Erreurs

| Code | Cas |
|------|-----|
| 400 | Body invalide : `text` manquant, vide, ou trop court (< 20 caractères) |
| 500 | Erreur interne : échec de l'appel IA ou réponse mal formée |

## Tests

```bash
npm test
```

Les tests couvrent : validation d'entrée (3 cas), happy path, et gestion d'erreur du service IA. Le service Gemini est mocké — aucune clé API nécessaire pour lancer les tests.

## Choix techniques

- **Express** — Standard, léger, maîtrisé. Pas besoin de plus pour un service mono-endpoint.
- **Zod** — Validation d'entrée ET de la sortie du LLM. Garantit un contrat JSON strict même si le modèle dérape.
- **Google Gemini (gemini-3-flash-preview)** — Free tier sans carte bancaire, SDK simple, modèle suffisant pour de l'analyse de texte.
- **Architecture routes/controllers/services** — Séparation claire des responsabilités sans sur-abstraction. Le controller orchestre, le service gère l'IA, les schémas définissent les contrats.
- **Vitest + supertest** — Tests d'intégration HTTP qui vérifient la chaîne complète (route → controller → validation → service → réponse).

## Usage de l'IA

Ce projet a été réalisé avec l'assistance de Claude Code (Anthropic), utilisé comme un binôme technique.

### Mon approche

L'IA propose, je décide. Chaque étape du projet a suivi le même processus :

1. **Je définis** — L'architecture, la stack, les patterns et les conventions ont été décidés par moi en amont. L'IA n'a pas choisi la structure du projet.
2. **L'IA propose** — Pour chaque fichier, l'IA génère une implémentation que j'analyse avant de l'intégrer.
3. **Je challenge** — Avant d'accepter du code, je pose des questions sur les choix faits (pourquoi un `try/catch` ici et pas là, pourquoi `void`, pourquoi pas de `201`). Si je ne comprends pas, je ne copie pas.
4. **Je corrige et j'ajuste** — Plusieurs modifications sont venues de moi : export nommé plutôt que default, centralisation du préfixe `/api`, seuil de validation à 20 caractères, suppression du `default` sur le PORT pour forcer la configuration explicite. J'ai également fait réécrire le prompt Gemini pour le rendre plus précis (format attendu des actions, distinction summary/actions/risks, réponse dans la langue du transcript).
5. **Je valide** — Chaque fichier est créé manuellement, le serveur testé, les erreurs analysées (ex : l'API Zod v4 avait changé, c'est moi qui ai remonté l'erreur TypeScript).

### Ce que l'IA a apporté

- Accélération de l'écriture du code boilerplate.
- Suggestions de structure et de bonnes pratiques.
- Génération du prompt Gemini et du transcript de test.

### Ce que l'IA n'a pas fait

- Aucune décision d'architecture.
- Aucun code intégré sans compréhension préalable.
- Aucun debug en aveugle — quand un problème est survenu (quota Gemini, erreur Zod v4), j'ai d'abord analysé l'erreur avant de chercher une solution.

### Conviction

Garder le contrôle sur l'IA est indispensable. Un développeur qui délègue sans comprendre produit du code qu'il ne pourra ni maintenir, ni défendre, ni débugger. L'IA est un accélérateur, pas un substitut au jugement d'ingénierie.

## Limites connues

- **Pas de rate limiting** — En production, il faudrait limiter les requêtes pour protéger le quota Gemini et éviter les abus.
- **Pas d'authentification** — L'endpoint est ouvert. Un middleware d'auth serait nécessaire en contexte réel.
- **Dépendance au LLM** — La qualité de l'analyse dépend du modèle. Le prompt est optimisé mais le résultat reste non déterministe.
- **Pas de cache** — Deux requêtes identiques appellent Gemini deux fois. Un cache sur le hash du texte serait pertinent en production.
- **Pas de limite de taille** — Un transcript très long pourrait dépasser les limites de tokens du modèle.
- **Pas de CORS** — Pas de client navigateur prévu. À ajouter si un frontend consomme l'API directement.
