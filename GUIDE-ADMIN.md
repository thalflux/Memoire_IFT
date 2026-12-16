# Guide d'utilisation rapide — Administrateurs de l'Institut
## Mémoire IFT, portail des communautés tech de Lomé

### Accès
- Site public : l'adresse déployée. Aucun compte requis pour consulter
  le registre des communautés et l'historique des événements.
- Espace équipe : ajouter `/espace-equipe-ift` à l'adresse (lien non
  publié sur le site), puis identifiant + mot de passe.

### Rôles
- **Admin Institut** : tout, y compris registre des conventions (étanche),
  validation des fiches, journal d'audit, bilan, abonnés.
- **Responsable communauté** : dépose et suit les événements de sa
  communauté, consulte le bilan. Ne voit ni les conventions, ni le journal.
- **Visiteur public** : consultation seule.
Créer un compte : `node create-admin.js <identifiant>` (admin) ou
`node create-admin.js <identifiant> --role=responsable --communaute="Python Lomé"`.

### Au quotidien
1. **File de validation** : publier ou refuser les événements déposés.
2. **Conventions** : enregistrer chaque convention signée (communauté,
   objet, début, échéance). Alerte orange à moins de 90 jours, rouge si expirée.
3. **Bilan chiffré** : communautés, membres, événements, participants,
   conventions actives et bientôt expirées, par année et par communauté.
   Bouton d'export CSV pour les rapports d'activité.
4. **Journal d'audit** : connexions, validations, suppressions,
   conventions, avec date, compte et adresse IP.
5. **Dossiers** : archives par catégorie, année ou communauté, documents liés.
6. **Notion** (bonus) : synchronisation des fiches publiées si configurée.

### Données personnelles (RGPD, loi togolaise n° 2019-014)
Minimisation : aucune donnée de participant n'est collectée, seuls des
effectifs. Consentement explicite demandé à chaque dépôt. Suppression
d'une fiche possible à tout moment depuis les Dossiers (Admin Institut).
