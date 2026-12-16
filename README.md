# Mémoire IFT — portail des communautés tech de Lomé

Portail de centralisation des communautés tech de Lomé pour l'Institut
français du Togo : registre des communautés et de leurs référents,
historique des événements, registre des conventions, bilan chiffré.
Backend Node.js (>= 18, seule dépendance : `pg`), PostgreSQL ou fichier
JSON local, interface entièrement en français, responsive et légère.

## Lancer en local

```bash
cp .env.example .env   # remplir ADMIN_PASSWORD et les clés IA
npm install
node server.js         # http://localhost:3000
```

## Comptes et rôles

L'espace équipe n'a aucun lien visible sur le site public : accès par le
lien secret `/espace-equipe-ift` (changeable via `ADMIN_PATH`), puis
identifiant + mot de passe vérifiés côté serveur (hachage scrypt).

```bash
node create-admin.js test    # Admin Institut (mot de passe : 12 car. min.)
node create-admin.js resp --role=responsable --communaute="Python Lomé"
node create-admin.js --liste
```

- **Admin Institut** : tout, y compris conventions, journal d'audit, bilan.
- **Responsable communauté** : depose et suit les evenements de sa communaute et consulte le bilan, sans accès
  au registre des conventions ni au journal (refus 403 côté serveur).
- **Visiteur public** : consultation et dépôt d'événement avec
  consentement explicite.

Si `DATABASE_URL` est défini, les comptes sont créés dans la base, donc
valables en ligne : lancer la commande depuis son ordinateur avec l'URL
de la base de production. Les mots de passe des comptes de test du jury
sont transmis hors dépôt, jamais dans le code.

## Déploiement

`render.yaml` fourni (Render, ou équivalent). Variables d'environnement
à créer chez l'hébergeur : `DATABASE_URL` (PostgreSQL, ex. Neon),
`ADMIN_PASSWORD`, `ADMIN_PATH`, `GROQ_API_KEY` (et éventuellement
`GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `MISTRAL_API_KEY` pour la
bascule IA automatique quand un quota est épuisé), `NOTION_TOKEN` et
`NOTION_DATABASE_ID` pour la synchronisation Notion (bonus).

Sans `DATABASE_URL`, les données sont perdues à chaque redéploiement :
en production, PostgreSQL est requis.

## Conformité au brief

- Registre commun des communautés tech et de leurs référents.
- Historique centralisé des événements (dates, participants, comptes rendus).
- Registre des conventions étanche (Admin Institut uniquement), alertes
  d'échéance à 90 jours.
- Bilan chiffré exportable en CSV pour les rapports d'activité.
- Journalisation des actions sensibles, visible dans le dashboard.
- RGPD et loi togolaise n° 2019-014 : minimisation (effectifs seuls,
  aucune donnée de participant), consentement explicite au dépôt.
- Stack : Node.js + PostgreSQL (compatible Neon via `DATABASE_URL`),
  déployable sur Render ou équivalent. Le brief recommande
  Next.js/Neon/Vercel/Auth.js ; choix assumé d'une stack équivalente
  plus légère, mêmes garanties, optimisée pour les connexions modestes.

Voir `GUIDE-ADMIN.md` pour l'utilisation quotidienne et `VIDEO-DEMO.md`
pour le scénario de démonstration.

