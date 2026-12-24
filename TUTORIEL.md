# Misdigestion — manuel de reprise et de réalisation

## 1. Pourquoi ce projet existe
Une œuvre artistique fictive, expérimentale et non commerciale, conçue comme un livre-menu gastronomique sur smartphone. Le raffinement initial se désagrège progressivement jusqu'à révéler la détresse de l'auteur fictif et l'absurdité de la mise en scène. Ce n'est pas un vrai restaurant.

## 2. Ce qui existe déjà
Le dépôt https://github.com/kutrus/Misdigestion- (branche main) contient un site statique HTML/CSS/JavaScript, sans serveur applicatif. index.html est l'entrée, framework/style.css gère l'apparence, framework/book.js la navigation et les médias. 25 pages autonomes, cinq chapitres de cinq pages, accueil et fin (27 écrans), plus Help (28 dossiers). Aucun produit n'est obligé de réapparaître. La publication est à activer par l'auteur; les médias définitifs restent à fournir et les tests mobiles à faire.

## 3. Plan artistique proposé
- Chapitre 1, pages 01–05 : luxe, précision, nourriture parfaite.
- Chapitre 2, pages 06–10 : mélancolie, premières fissures.
- Chapitre 3, pages 11–15 : étrangeté, perte de cohérence.
- Chapitre 4, pages 16–20 : détresse, rupture visuelle et sonore.
- Chapitre 5, pages 21–25 : absurdité, effondrement du sens.
- Fin : révélation ou silence, à décider.
Les intitulés et le contenu exact sont libres; ceci est une proposition, pas un scénario imposé.

## 4. Remplir une page sans programmer
Ouvrir le dépôt, branche main, puis content/chapitre-1/page-01/. Cliquer description.txt puis le crayon Edit. Première ligne = titre; lignes suivantes = texte libre. Exemple :
```
Burrata
Prix : 18 €
Ingrédients : burrata, basilic, huile d'olive.
Préparation : dressage délicat.
Effets positifs : plaisir et fraîcheur.
Effets négatifs : à définir dans la fiction.
```
Cliquer Commit changes. Dans le même dossier, Add file > Upload files, déposer video.mp4 et éventuellement audio.mp3, puis Commit changes. Pour remplacer un fichier, utiliser le même nom exact (minuscules). Si l'interface refuse un remplacement, utiliser Git local ou supprimer puis téléverser le fichier. Ne pas changer les chemins ni les noms du framework. Les fichiers manquants affichent un emplacement provisoire. La vidéo est prévue en boucle, initialement muette; le bouton Son active le son. Attention à ne pas superposer deux pistes involontairement.

Dossiers : content/00-accueil/ ; content/chapitre-1/page-01 à page-05 ; chapitre-2/page-06 à page-10 ; chapitre-3/page-11 à page-15 ; chapitre-4/page-16 à page-20 ; chapitre-5/page-21 à page-25 ; content/26-fin/ ; content/help/. Chaque dossier utilise description.txt, video.mp4 et audio.mp3 facultatif. Garder les avertissements de l'accueil et de Help.

## 5. Produire les médias
Photographier les plats et objets. Animer les photos personnelles avec Kling AI; composer les musiques avec Suno payant et ses propres paroles. Exporter en MP4 H.264/AAC, idéalement 720p ou 1080p, boucles courtes, et MP3 pour les pistes séparées. Viser 5–15 Mo par vidéo si possible; GitHub bloque les fichiers Git ordinaires de plus de 100 Mio et limite les uploads web à 25 Mio. Garder les masters hors du dépôt. Vérifier les conditions Suno/Kling, droits à l'image et licences avant diffusion. La WTFPL v2 couvre uniquement le framework; voir LICENSE et DROITS.md. Les médias ne sont pas automatiquement libres.

## 6. Carnet des idées à ne pas perdre
1. Scream & Shout (will.i.am/Britney Spears, identification probable) : passage repère évoquant le cri, noir et blanc brutal, visage inquiétant repéré dans Lightroom.
2. Filmer l'écran d'un smartphone qui feuillette le menu, puis basculer vers un film autonome; perte de contrôle.
3. Chinese Man — In My Room : passage repère évoquant le passé (à vérifier), intro vidéo avec Tito en arrière-plan.
4. Biagi : paroles perçantes, traduction française synchronisée en sous-titres, comme narration intérieure.
5. Rabbit Junk : refrain repère « I don't give a fuck », montage de représentations d'un même objet (bouteille de bière), pièce lumineuse.
6. Contrast / Monkey Boy (référence à vérifier) : refrain, viande excessivement rouge, écoulement animé avec Kling.
7. Prologue : « Je ne sais pas pourquoi, mais je ne peux pas ne pas le faire. » Puis traite des vaches et splash blanc de lait.
Ces références musicales sont des inspirations historiques, pas des médias autorisés. La décision récente privilégie des musiques originales Suno; recréer les intentions sans copier les chansons ni leurs paroles. La transition vers un film autonome et les sous-titres synchronisés ne sont pas encore implémentés dans le framework.

## 7. Tester avant publication
Télécharger le dépôt (Code > Download ZIP), extraire, ouvrir un terminal dans le dossier et lancer python -m http.server 8000 (Python requis). Ouvrir http://localhost:8000/ ; ne pas ouvrir index.html directement en file://. Sur le même Wi-Fi, tester éventuellement via l'adresse IP locale de l'ordinateur, si le pare-feu le permet. Ce serveur local est uniquement pour les tests, pas un hébergement.
Vérifier les 25 pages, accueil, fin, Help, flèches, retour, vidéos, son, lisibilité, portrait, Safari iPhone et Chrome Android, connexion lente. Vérifier les avertissements et l'absence de fichiers privés, secrets, métadonnées sensibles ou médias non autorisés, y compris dans l'historique Git.

## 8. Publier gratuitement
Quand tout est prêt : Settings > General > Danger Zone > Change repository visibility > Public (attention : fichiers et historique deviennent publics). Puis Settings > Pages > Build and deployment > Source : Deploy from a branch > main > / (root) > Save. Attendre le succès du déploiement. URL attendue : https://kutrus.github.io/Misdigestion-/ . Tester en navigation privée et sur smartphone avant partage Signal. Les commits suivants déclenchent normalement une mise à jour. Aucun GitLab ni serveur payant nécessaire.

## 9. Checklist finale
- [ ] Écrire les 25 descriptions et définir les cinq ambiances.
- [ ] Préparer accueil, fin et Help.
- [ ] Produire et compresser les 25 vidéos et les pistes voulues.
- [ ] Insérer les médias et vérifier leur provenance et leurs droits.
- [ ] Décider quelles idées expérimentales nécessitent des évolutions du framework.
- [ ] Tester tous les écrans sur mobile, le son et la performance.
- [ ] Vérifier la confidentialité de tout le dépôt et de son historique.
- [ ] Rendre public et activer GitHub Pages.
- [ ] Vérifier l'URL publique puis partager.
