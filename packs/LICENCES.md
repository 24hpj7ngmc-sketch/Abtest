# packs/ : les modèles 3D gratuits lus par le jeu (socle des packs, master prod 7, 7/12/2026)

Servi par GitHub Pages à côté de `index.html` ; lu seulement sur une île d'essai « au maximum » (essai des packs, `atelier/src/lobby/packs.js`), jamais sur une vraie île.
Fabriqué par `python3 atelier/outils/packs.py <kit>/glTF <nature>/sources packs` (convertisseur FBX → GLB : `atelier/outils/fbx2glb.py`).

## kit/ : Medieval Village MegaKit (Quaternius)
- Auteur : Quaternius (https://quaternius.com, https://quaternius.itch.io/medieval-village-megakit).
- Licence : **CC0 1.0 Universal** (domaine public, aucune attribution obligatoire ; le fichier LICENSE du dépôt source le dit).
- Source utilisée : https://github.com/J-Ponzo/gltf-medieval-village-megakit (la version gratuite en glTF, commit `21104b4`).
- Ce qui est ici : les 24 pièces dont se sert le Marchand de l'essai, en `.glb` (couleur de base seulement : ni normal map ni rugosité), et leurs 8 textures en JPEG 1024 px (la feuille de lierre en PNG 512 px).

## nat/ : Ultimate Stylized Nature (Quaternius)
- Auteur des modèles et des textures : Quaternius (https://quaternius.com). Ses packs sont publiés sous **CC0** (« CC0 License as always » sur ses pages itch.io) ; la page de ce pack précis n'a pas été relue (à vérifier si besoin).
- Source utilisée : https://github.com/walterpalladino/godot-quaternius-ultimate-stylized-nature (commit `d36a064`), un projet Godot qui reprend les FBX et les textures de Quaternius ; ce dépôt est sous licence MIT (© 2025 Walter H. Palladino) : avis gardé ci-dessous par prudence.
- Ce qui est ici : 27 modèles (arbres normaux 1-4, bouleaux 1-3, pins 1-3, rochers 1-5, buissons, fleurs, plantes, herbes), convertis du FBX en `.glb` (sommets indexés, normales en octets : KHR_mesh_quantization), et leurs textures en 512 px (PNG avec transparence pour les feuillages et les fleurs, JPEG pour les écorces, les rochers, l'herbe). Les feuilles de pin : couleur (0,145, 0,275, 0,068) posée dans le GLB si la texture manque.

### Avis MIT du dépôt walterpalladino/godot-quaternius-ultimate-stylized-nature
MIT License — Copyright (c) 2025 Walter H. Palladino. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## nat-neige/ : Low Poly Nature Pack, version enneigée (flo-bit) — V25.3, l'île vue de près
- Auteur : flo-bit (https://github.com/flo-bit, https://flo-bit.itch.io).
- Licence : **CC0** (domaine public). Vérifié le 20/12/2026 dans le dépôt source : son dépôt n'a pas de fichier LICENSE, mais son `Readme.md` dit « All packs are licensed under CC0, do whatever you want with them » et `nature-pack/Readme.md` « cc0, do whatever you want with it, credits are appreciated though ». Crédit donné ici par politesse.
- Source utilisée : https://github.com/flo-bit/low-poly-asset-packs (commit `61bbdb0`), dossier `nature-pack/glb`.
- Ce qui est ici : `pine_tree_1_snow`, `pine_tree_2_snow`, `pine_tree_3_snow`, `common_tree_1_snow`, relus par `python3 atelier/outils/packs.py --neige <nature-pack/glb>` (une primitive par matière, sommets indexés, normales en octets, sans texture : couleurs de base seulement).
