# DIH — Formation & Inter

Application pédagogique BMPM : Détachement d'Intervention Héliporté.

## Contenu
- Formation équipier DIH et chef d'équipe
- Fiche réflexe N°1 et grue CM
- Notices des 4 motopompes : MARK 3, TOHATSU VE 1500, EFP-500-FL, FYR PAK
- Quiz, checklists et retour d'intervention
- Inventaires v5 VRCG/TPHR/CM : 197 lignes avec leurs quantités
- 57 masses unitaires

## Version
v17 du 23 décembre 2026. Les indications « Source », les références de cellules et l'écran de méthode sont retirés de l'interface. Les corrections fonctionnelles de la v16 sont conservées : pochette ×1 avec son lieu de récupération, cales de bois ×2, affichage TPHR DIH, sections COFFRE ARRIERE et légendes photo sans annotation provisoire. La rubrique dédiée aux clés reste retirée ; leurs six lignes restent dans les inventaires.

## Utilisation
PWA installable sur [GitHub Pages](https://jeffbuzz060684.github.io/formation-dih/) et sur le [miroir Netlify](https://formationdih.netlify.app/).

Chrome : menu ⋮ puis « Ajouter à l'écran d'accueil ».

## Build et déploiement
Les sources sont dans `src/`. Le fichier `index.html` est généré pendant le build :

```bash
node tools/assemble.js && node test-harness.js && node tools/gen-icons.js
```

L'assembleur vérifie le SHA-256 attendu dans `src/index.sha256`. Les **516 tests** du harnais doivent passer avant la génération des icônes et le déploiement. GitHub Pages et Netlify exécutent automatiquement cette chaîne à chaque push sur `main`.
