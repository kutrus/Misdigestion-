# Misdigestion — framework V2
31 écrans (accueil, 27 pages, deux écrans hors cadre et épilogue), plus Help indépendant.
Chaque dossier content/ contient description.txt : première ligne = titre, reste = texte libre. Déposer video.mp4 dans le même dossier. Facultatif audio.mp3. Les vidéos absentes affichent un écran provisoire. Les 5 chapitres sont indépendants et ne répètent aucun produit imposé.
Site statique HTML/CSS/JS. Tester via un serveur HTTP local (python -m http.server), pas file://. GitHub Pages : branche main, racine, selon les droits et le forfait. GitLab Pages : importer le dépôt dans GitLab et activer le pipeline fourni. Aucun hébergement GitLab n'est créé automatiquement. Vidéos H.264/AAC compressées recommandées.


## Chapitre V — sortie du menu (prototype)
- `#25` : fermeture du menu ; compteur négatif de -001, -002, -003… Le texte de la couverture est dans `content/chapitre-5/page-23/description.txt` (titre en première ligne, puis sous-texte).
- `#26` : galerie interactive, sans score ni interprétation imposée. Chaque sélection réalise portrait → image → même portrait. Les images sont servies localement dans le dépôt, sans serveur applicatif.
- Dans `content/chapitre-5/page-24/`, remplacer `portrait.jpg` par le portrait de l'artiste et les six fichiers `01-repas.jpg` à `06-soleil.jpg` par les véritables images, ou modifier les noms dans `gallery.json`. Ce JSON contient les textes alternatifs descriptifs, les crédits et les durées des plans en millisecondes. Adapter ou supprimer les anciens crédits au remplacement des images. Les images provisoires restent sous leurs licences respectives ; elles ne sont pas couvertes par la licence du framework. Le portrait d'archive n'est pas celui de l'artiste. Les miniatures sont cadrées par CSS.
- Le texte de consigne est dans `page-24/description.txt`. La page 25 est un écran d'évaluation. Les deux choix mènent à la page 28 sans enregistrer ni transmettre la réponse. L'épilogue est conservé au nouvel index 30.

Le portrait d'archive est grossi par les paramètres facultatifs `zoom` et `focus` dans `gallery.json` afin de mettre le visage en valeur. Retirer ces deux paramètres lors du remplacement du portrait si le cadrage d'origine convient.


- `#27` : borne de satisfaction, deux boutons. Question modifiable dans `content/chapitre-5/page-25/description.txt`. Réponse visuelle momentanée et vibration facultative selon la compatibilité du navigateur ; aucun vote stocké ou envoyé, aucun branchement des réponses.


## Hors cadre après la borne
- `#28` : écran noir « Qui ? ». Appuyer sur le mot pour avancer ; texte modifiable dans `content/26-qui/description.txt`.
- `#29` : écran neutre « Qui décide ? », question modifiable dans `content/27-expression/description.txt`. Import de photos multiples, selfies frontaux, enregistrements audio multiples et texte libre, cumulables. Le bouton Envoyer s'active seulement si au moins une contribution valable est présente. Un fichier vide, une simple ouverture de caméra ou du texte blanc ne suffisent pas. On peut supprimer une contribution, ce qui recalcule immédiatement l'état du bouton.
- Prototype **strictement local** : aucun endpoint, analytics de contribution, cookie ou stockage persistant. Les médias sont des Blob URLs locales, qui sont révoquées à la suppression ou à la sortie. Envoyer déverrouille seulement la page suivante, ne transmet aucun contenu. L’accueil s’ouvre directement, sans demander d’autorisation. Caméra et microphone demandent chacun une autorisation du navigateur uniquement lorsque le lecteur choisit l’action correspondante et sont arrêtés à la sortie. Prévoir une collecte séparée et une validation de confidentialité si cette fonction doit un jour transmettre des contributions réelles.
- `#30` : épilogue existant, dossier `content/26-fin/` conservé. Accès normal seulement après une contribution ; si l'on recharge #30 sans état de session, redirection à #29. Cette restriction client n'est pas une authentification ou protection de données.

## Deux nouvelles pages avant Fracture
- `#22` : Plaisirs artificiels, dossier `content/chapitre-5/page-22-plaisirs/`, vidéo et texte remplaçables.
- `#23` : Le pain quotidien, dossier `content/chapitre-5/page-23-abandon/`. Image volontairement indisponible : deux relances simulées, la deuxième révèle des défauts d’affichage dans la page. Aucun appel réseau pour l’image, aucun accès au matériel. Le texte reste dans `description.txt`. La navigation avance après deux essais ; retour et Help restent disponibles. Les effets et tentatives sont réinitialisés à la sortie ; le mode mouvement réduit ne produit aucun déplacement.
- `#24` : Fracture, texte existant conservé dans `content/chapitre-5/page-22/`. Les écrans suivants sont décalés de deux positions ; leurs dossiers ne changent pas.

## Fracture : miroir en direct (#24)
Le média de cette page est remplacé par la caméra avant (flux vidéo local, sans microphone). Une activation volontaire est demandée sur la page ; un retour ultérieur dans la même session peut reprendre le flux si la permission est toujours accordée. Aucun enregistrement, téléchargement de photo ou envoi réseau n’est réalisé. Le flux est libéré à la sortie, à la mise en arrière-plan, à la fermeture ou en appuyant sur Couper la caméra. Le refus et l’indisponibilité ne bloquent pas la navigation. Le texte reste dans `content/chapitre-5/page-22/description.txt`.
