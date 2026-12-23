# Formation DIH 🚁

Application pédagogique BMPM : Détachement d'Intervention Héliporté.

## Contenu
- Formation équipier DIH et chef d'équipe
- Fiche réflexe N°1 et grue CM
- Notices des 4 motopompes : MARK 3, TOHATSU VE 1500, EFP-500-FL, FYR PAK
- Quiz, checklists et retour d'intervention
- Inventaires VRCG/VHR/CM, masses et clés

## Utilisation
PWA installable sur [GitHub Pages](https://jeffbuzz060684.github.io/formation-dih/) et sur le [miroir Netlify](https://formationdih.netlify.app/).

Chrome : menu ⋮ puis « Ajouter à l'écran d'accueil ».

## Build et déploiement
Les sources sont dans `src/`. Le fichier `index.html` est généré pendant le build, sans modifier son contenu valide :

```bash
node tools/assemble.js
node test-harness.js
node tools/gen-icons.js
```

L'assembleur vérifie le SHA-256 attendu dans `src/index.sha256`. Les 509 tests doivent passer avant la génération des icônes et le déploiement. GitHub Pages et Netlify exécutent automatiquement cette chaîne à chaque push sur `main`.
