# Post-scriptum — casque WH-1000XM6 à 0 % dans Sound Connect

**Situation rapportée :** Android affiche 100 %, l'application Sony 0 %, l'actualisation du firmware est bloquée. Le casque fonctionne. On ne peut pas savoir à distance quelle valeur est correcte.

## Procédure par ordre de diagnostic

1. **Charge réelle :** casque éteint, câble USB-C fourni et chargeur adapté. Laisser charger complètement. Débrancher, allumer, attendre la connexion puis presser brièvement le bouton alimentation pour écouter l'indication de batterie du casque. Le guide Sony précise que l'estimation vocale est approximative ; elle constitue néanmoins un troisième point de comparaison. Noter les trois valeurs.
2. **Isoler le téléphone :** couper Bluetooth sur les autres appareils déjà associés (PC, tablette, autres téléphones) ; éviter le multipoint. Mettre Sound Connect à jour, fermer/réouvrir l'application, puis oublier le casque dans les réglages Bluetooth et l'appairer de nouveau.
3. **Reset physique Sony (si non essayé) :** avec casque relié au chargeur USB-C, maintenir Power et NC/AMB environ 5 secondes. Le témoin de charge s'éteint puis se rallume. Les appairages et réglages sont conservés.
4. Si nécessaire, **initialisation usine**, distincte du reset : casque éteint et câble USB retiré, maintenir Power et NC/AMB environ 10 secondes jusqu'aux quatre clignotements bleus. Cela efface les appairages et rétablit les paramètres d'usine. Oublier le casque sur le téléphone, puis réappairer.
5. **Test discriminant :** associer uniquement le casque à un autre smartphone Android ou iPhone équipé de la version actuelle de Sony Sound Connect. Si ce second téléphone affiche une valeur cohérente, charger les deux appareils complètement, couper les connexions Bluetooth concurrentes et lancer la mise à jour par l'application Sony. Désactiver l'économie d'énergie ; garder les appareils proches et ne pas les éteindre ni charger le casque pendant la mise à jour.
6. Si la voix du casque et/ou Sound Connect restent incohérents sur deux appareils, malgré charge complète, reset et réappairage, ne pas contourner le seuil de sécurité de mise à jour. Contacter Sony ou le revendeur avec captures, version de firmware et version de l'application, résultat du test vocal et essai sur un second téléphone. Cela isole un défaut potentiel du casque/firmware, sans pouvoir imposer le diagnostic matériel.

**Conclusion honnête :** cette procédure peut débloquer le problème ou isoler sa cause. Aucun test sur l'appareil physique n'a été exécuté ici. Le correctif n'est donc pas confirmé.

## Documentation officielle
- [Indication de batterie](https://helpguide.sony.net/mdr/2984/v1/fr/contents/TP1001856437.html)
- [Reset](https://helpguide.sony.net/mdr/2984/v1/fr/contents/TP1001863196.html)
- [Initialisation usine](https://helpguide.sony.net/mdr/2984/v1/fr/contents/TP1001863195.html)
- [Conditions de mise à jour](https://helpguide.sony.net/mdr/2984/v1/fr/contents/TP1001861114.html), y compris le seuil de plus de 20 % pour la mise à jour *automatique* et les précautions si l'actualisation échoue.
- [Assistance : mise à jour qui ne se termine pas](https://www.sony.fr/electronics/support/wireless-headphones-bluetooth-headphones/wh-1000xm6/articles/00206321)
- [Assistance : problèmes de connexion à Sound Connect](https://www.sony.fr/electronics/support/wireless-headphones-bluetooth-headphones/wh-1000xm6/articles/00262840)
- [Firmware et mises à jour disponibles](https://www.sony.fr/electronics/support/wireless-headphones-bluetooth-headphones/wh-1000xm6/downloads)
