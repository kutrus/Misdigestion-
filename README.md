# Misdigestion — framework V2
27 écrans (accueil, 25 pages, fin), plus Help indépendant.
Chaque dossier content/ contient description.txt : première ligne = titre, reste = texte libre. Déposer video.mp4 dans le même dossier. Facultatif audio.mp3. Les vidéos absentes affichent un écran provisoire. Les 5 chapitres sont indépendants et ne répètent aucun produit imposé.
Site statique HTML/CSS/JS. Tester via un serveur HTTP local (python -m http.server), pas file://. GitHub Pages : branche main, racine, selon les droits et le forfait. GitLab Pages : importer le dépôt dans GitLab et activer le pipeline fourni. Aucun hébergement GitLab n'est créé automatiquement. Vidéos H.264/AAC compressées recommandées.


## Chapitre V — sortie du menu (prototype)
- `#23` : fermeture du menu à 00:00. Le texte de la couverture est dans `content/chapitre-5/page-23/description.txt` (titre en première ligne, puis sous-texte).
- `#24` : galerie interactive, sans score ni interprétation imposée. Chaque sélection réalise portrait → image → même portrait. Les images sont servies localement dans le dépôt, sans serveur applicatif.
- Dans `content/chapitre-5/page-24/`, remplacer `portrait.jpg` par le portrait de l'artiste et les six fichiers `01-repas.jpg` à `06-soleil.jpg` par les véritables images, ou modifier les noms dans `gallery.json`. Ce JSON contient les textes alternatifs descriptifs, les crédits et les durées des plans en millisecondes. Adapter ou supprimer les anciens crédits au remplacement des images. Les images provisoires restent sous leurs licences respectives ; elles ne sont pas couvertes par la licence du framework. Le portrait d'archive n'est pas celui de l'artiste. Les miniatures sont cadrées par CSS.
- Le texte de consigne est dans `page-24/description.txt`. La page 25 est un écran d'évaluation. Les deux choix mènent à la page 26 sans enregistrer ni transmettre la réponse. L'épilogue reste inchangé.

Le portrait d'archive est grossi par les paramètres facultatifs `zoom` et `focus` dans `gallery.json` afin de mettre le visage en valeur. Retirer ces deux paramètres lors du remplacement du portrait si le cadrage d'origine convient.


- `#25` : borne de satisfaction, deux boutons. Question modifiable dans `content/chapitre-5/page-25/description.txt`. Réponse visuelle momentanée et vibration facultative selon la compatibilité du navigateur ; aucun vote stocké ou envoyé, aucun branchement des réponses.
