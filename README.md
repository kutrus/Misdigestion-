# Misdigestion — framework V2
31 écrans (accueil, 27 pages, deux écrans hors cadre et épilogue), plus Help indépendant.
Chaque dossier content/ contient description.txt : première ligne = titre, reste = texte libre. Déposer video.mp4 dans le même dossier. Facultatif audio.mp3. Les vidéos absentes affichent un écran provisoire. Les 5 chapitres sont indépendants et ne répètent aucun produit imposé.
Site statique HTML/CSS/JS. Tester via un serveur HTTP local (python -m http.server), pas file://. GitHub Pages : branche main, racine, selon les droits et le forfait. GitLab Pages : importer le dépôt dans GitLab et activer le pipeline fourni. Aucun hébergement GitLab n'est créé automatiquement. Vidéos H.264/AAC compressées recommandées.


## Chapitre V — sortie du menu (prototype)
- `#25` : écran noir « Votre temps est écoulé. Avez-vous profité de votre repas ? », compteur -001, -002, -003… et deux smileys gris identiques. Les deux réponses mènent à #26 et ne sont ni stockées ni envoyées. Les textes sont modifiables dans `content/chapitre-5/page-23/description.txt`.
- `#26` : écran noir avec une question sur l’âge et un curseur. Le texte est modifiable dans `content/chapitre-5/page-26-age/description.txt`, les bornes dans `range.json` (0–122 par défaut). Le déplacement reste local, n'est pas enregistré et n’influence pas la suite.
- `#27` : galerie interactive, sans score ni interprétation imposée. Chaque sélection réalise portrait → image → même portrait. Les images sont servies localement dans le dépôt, sans serveur applicatif.
- Dans `content/chapitre-5/page-24/`, remplacer `portrait.jpg` par le portrait de l'artiste et les six fichiers `01-repas.jpg` à `06-soleil.jpg` par les véritables images, ou modifier les noms dans `gallery.json`. Ce JSON contient les textes alternatifs descriptifs, les crédits et les durées des plans en millisecondes. Adapter ou supprimer les anciens crédits au remplacement des images. Les images provisoires restent sous leurs licences respectives ; elles ne sont pas couvertes par la licence du framework. Le portrait d'archive n'est pas celui de l'artiste. Les miniatures sont cadrées par CSS.
- Le texte de consigne est dans `page-24/description.txt`. L'épilogue reste à l’index 30.

Le portrait d'archive est grossi par les paramètres facultatifs `zoom` et `focus` dans `gallery.json` afin de mettre le visage en valeur. Retirer ces deux paramètres lors du remplacement du portrait si le cadrage d'origine convient.


L'ancienne borne de satisfaction autonome a été fusionnée avec #25 ; son ancien dossier reste dans le dépôt mais n'apparaît plus dans le parcours.


## Hors cadre après la galerie
- `#28` : écran noir « Qui ? ». Appuyer sur le mot pour avancer ; texte modifiable dans `content/26-qui/description.txt`.
- `#29` : écran neutre « Qui décide ? », question modifiable dans `content/27-expression/description.txt`. Import de photos multiples, selfies frontaux, enregistrements audio multiples et texte libre, cumulables. Le bouton Envoyer s'active seulement si au moins une contribution valable est présente. Un fichier vide, une simple ouverture de caméra ou du texte blanc ne suffisent pas. On peut supprimer une contribution, ce qui recalcule immédiatement l'état du bouton.
- Prototype **strictement local** : aucun endpoint, analytics de contribution, cookie ou stockage persistant. Les médias sont des Blob URLs locales, qui sont révoquées à la suppression ou à la sortie. Envoyer déverrouille seulement la page suivante, ne transmet aucun contenu. L’accueil s’ouvre directement, sans demander d’autorisation. Caméra et microphone demandent chacun une autorisation du navigateur uniquement lorsque le lecteur choisit l’action correspondante et sont arrêtés à la sortie. Prévoir une collecte séparée et une validation de confidentialité si cette fonction doit un jour transmettre des contributions réelles.
- `#30` : après validation d'une contribution, transition immédiate vers un écran noir puis remplacement de l'URL par `fin.html`, document HTML vide, sans script, média, navigation ou contenu. Le dossier `content/26-fin/` est conservé sans être affiché. L'accès direct à #30 sans validation revient à #29 ; `fin.html` elle-même est publique et ne contient aucune donnée.

## Deux nouvelles pages avant Fracture
- `#22` : Plaisirs artificiels, dossier `content/chapitre-5/page-22-plaisirs/`, vidéo et texte remplaçables.
- `#23` : Le pain quotidien, dossier `content/chapitre-5/page-23-abandon/`. Image volontairement indisponible : deux relances simulées, la deuxième révèle des défauts d’affichage dans la page. Aucun appel réseau pour l’image, aucun accès au matériel. Le texte reste dans `description.txt`. La navigation avance après deux essais ; retour et Help restent disponibles. Les effets et tentatives sont réinitialisés à la sortie ; le mode mouvement réduit ne produit aucun déplacement.
- `#24` : Fracture, texte existant conservé dans `content/chapitre-5/page-22/`. Les écrans suivants sont décalés de deux positions ; leurs dossiers ne changent pas.

## Fracture : miroir en direct (#24)
Le média de cette page est remplacé par la caméra avant (flux vidéo local, sans microphone). Une activation volontaire est demandée sur la page ; un retour ultérieur dans la même session peut reprendre le flux si la permission est toujours accordée. Aucun enregistrement, téléchargement de photo ou envoi réseau n’est réalisé. Le flux est libéré à la sortie, à la mise en arrière-plan, à la fermeture ou en appuyant sur Couper la caméra. Le refus et l’indisponibilité ne bloquent pas la navigation. Le texte reste dans `content/chapitre-5/page-22/description.txt`.

## Accueil — invitation (#0)
Une carte d’invitation remplace le cadre vidéo. Le titre et le message sont modifiables dans `content/00-accueil/description.txt` (première ligne = titre, reste = message). Le bouton Prendre place ouvre la première page, sans demander d’autorisations. Le lien Avertissements et droits reste disponible ; aucune image ou vidéo n’est nécessaire sur l’accueil.

## Retour impossible (dans le menu)
Le bouton précédent garde son apparence. À partir de la page 1, il affiche un écran blanc pendant 2,8 secondes : « Il est impossible de retourner en arrière. » Toucher l’écran ou appuyer sur Échap le ferme et révèle la même page, sans changer l’URL. Les médias sont suspendus ; la caméra et le microphone sont arrêtés si nécessaire, les contributions déjà saisies restent intactes. Le retour depuis Help et les commandes natives du navigateur ne sont pas modifiés.
