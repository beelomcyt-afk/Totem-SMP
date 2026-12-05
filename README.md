# Totem SMP — site de candidatures

Site responsive en français avec formulaire et transmission directe vers un salon Discord privé via webhook.

## Démarrage local

1. Installe Node.js 18 ou plus récent.
2. Dans le dossier du projet, lance `npm install`.
3. Copie `.env.example` vers un fichier nommé `.env`.
4. Dans Discord, crée un webhook dans le salon privé de recrutement (Paramètres du salon → Intégrations → Webhooks).
5. Colle l'URL du webhook dans `DISCORD_WEBHOOK_URL` dans `.env`.
6. Lance `npm start`, puis ouvre `http://localhost:3000`.

**Ne partage jamais le fichier `.env` et ne colle jamais l'URL du webhook dans le code du navigateur.** Le webhook donne le droit de publier dans le salon où il a été créé.

## Mise en ligne

Déploie ce projet sur un hébergeur Node.js (par exemple Render, Railway ou un VPS). Ajoute `DISCORD_WEBHOOK_URL` dans les variables d'environnement du service, puis démarre avec `npm start`. Ne téléverse pas le fichier `.env`.

## À personnaliser

- Les noms et rôles sont dans `public/index.html`.
- Les taux indicatifs et les formats sont affichés dans `public/index.html` et validés côté serveur dans `server.js`.
- Le site ne stocke pas de base de données : chaque candidature est envoyée au webhook Discord. Si tu veux aussi un historique consultable sur le site, il faudra ajouter une base de données et un accès staff protégé.

## Sécurité / limites

- Le webhook reste côté serveur.
- Les champs sont validés côté serveur et les mentions Discord sont neutralisées.
- Ajoute une protection anti-spam / rate limit et une politique de confidentialité avant une ouverture publique à grande échelle.
- Le serveur ne vérifie pas automatiquement l'identité Discord ou Minecraft du candidat.
