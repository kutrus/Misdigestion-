# AVANT DE CROIRE — Sources et limites

État des vérifications : 1er janvier 2027. Les captures de la conversation et de Google Play ont été fournies par l'auteur. Elles montrent ce qui a été dit et affiché, non le niveau réel de la batterie ou les comportements des applications. Les extraits de fiches reproduits en typographie sont identifiés comme relevés, jamais comme captures originales.

## Le point de départ : Sony WH-1000XM6
- [Sony : Vérification de la charge restante de la batterie](https://helpguide.sony.net/mdr/2984/v1/fr/contents/TP1001856437.html) : charge approximative, affichage Android par HFP, conditions où la valeur peut être incorrecte. Ne confirme pas le bug précis 100 % / 0 %, le diagnostic BTHLE ni la commande request_sync du log.
- [Sony : Réinitialisation du casque](https://helpguide.sony.net/mdr/2984/v1/fr/contents/TP1001863196.html) : reset avec alimentation USB, paramètres conservés.
- [Sony : Initialisation du casque](https://helpguide.sony.net/mdr/2984/v1/fr/contents/TP1001863195.html) : opération différente, remet à zéro les paramètres et supprime appairages.
- [Sony : problèmes de mise à jour](https://www.sony.fr/electronics/support/wireless-headphones-bluetooth-headphones/wh-1000xm6/articles/00206321) : charge faible et autres causes possibles. Le correctif n'a pas été testé sur le casque.

## Le catalogue
- [Whales Growth, Inc., Google Play](https://play.google.com/store/apps/developer?id=Whales+Growth,+Inc.) : 20 titres affichés lors de la consultation, dont des outils techniques et grand public. Ne prouve ni effectif, ni chiffre d'affaires, ni code partagé ni intention.
- [Mermaid Live Editor](https://play.google.com/store/apps/details?id=com.mext.mermaideditor) : la description de l'application Android mentionne les appareils iPhone et iPad. Anomalie rédactionnelle, pas preuve de génération par IA.
- [Item Tracker](https://play.google.com/store/apps/details?id=com.mext.itemtracker) : déclarations de collecte et de partage négatives à la consultation, contrairement au texte de l'ancien log. Différence temporelle/régionale possible, ou erreur du log. Sans capture de la fiche au premier moment, la cause est indéterminée.
- [SQLZoo, application](https://play.google.com/store/apps/details?id=com.mext.sqlzoo), [SQLZoo, projet d'origine](https://www.sqlzoo.net/wiki/SQLZoo:About) : le second autorise largement la réutilisation de son matériel (y compris par IA) ; pas de conclusion sur relation, affiliation ou contrefaçon.
- [Mumble Voip – Team Speak Mumla](https://play.google.com/store/apps/details?id=com.mext.mumble), [Mumla, projet libre](https://github.com/quite/mumla) et [TeamSpeak](https://teamspeak.com/en/support/get-started/) : le titre associe des noms distincts, mais l'absence d'analyse du code ou de relation contractuelle empêche de conclure à une usurpation.
- [Google Play : Sécurité des données](https://support.google.com/googleplay/answer/11416267) : rubrique déclarative, distincte des permissions techniques ; certaines catégories/transferts sont exemptés. Une déclaration n'est pas un audit.

Aucun APK n'a été exécuté, aucun trafic intercepté, aucun code décompilé. Les deux hypothèses psychologiques sur l'auteur du catalogue restent indéterminées. Une société enregistrée n'exclut pas un développeur unique. Un nombre bas de téléchargements affiché ne permet pas de calculer les revenus.

## L'IA comme intermédiaire
- [NIST AI 600-1, 2024](https://doi.org/10.6028/NIST.AI.600-1) : risques de confabulation, d'intégrité informationnelle et de surconfiance.
- [Lee et al., CHI 2025](https://doi.org/10.1145/3706598.3713778) : enquête déclarative de 319 travailleurs du savoir, confiance accrue en l'IA associée à un moindre effort critique ; pas de preuve de causalité.
- [Sharma et al., 2023](https://www.anthropic.com/research/towards-understanding-sycophancy-in-language-models) : étude de cinq assistants et de quatre tâches, tendance à l'acquiescement dans les conditions étudiées ; pas un verdict sur chaque modèle.
- [Agrawal et al., 2024](https://aclanthology.org/2024.findings-eacl.62/) : références générées plausibles mais inexistantes/instables.
- [Perry et al., 2022](https://arxiv.org/abs/2211.03622) : étude contextualisée d'un assistant de code ; ne s'applique pas directement aux applications examinées.
- [OpenAI, 2025 : pourquoi les modèles hallucinent](https://openai.com/fr-FR/index/why-language-models-hallucinate/) : certains mécanismes d'évaluation récompensent davantage les suppositions que les aveux d'incertitude.

La comparaison avec les antivirus est une métaphore de l'hygiène numérique, pas une équivalence technique. Le prompt n'est ni une protection de sécurité, ni une garantie contre les erreurs, ni une validation scientifique d'un protocole. Il encourage des comportements de vérification.

## Post-scriptum
Voir [POSTSCRIPTUM.md](POSTSCRIPTUM.md) pour les étapes et les liens officiels de dépannage. Le problème physique n'a pas été déclaré résolu sans test.

## Complément d’enquête V3 — 2 janvier 2027

- [Bluetooth Debugger & Inspector, Google Play](https://play.google.com/store/apps/details?id=com.mext.bthelper) : outil effectivement présent au catalogue Whales Growth. La fiche annonce l’inspection de périphériques, la lecture et l’écriture de données, l’export de journaux et la mise à jour de firmware. Les fonctionnalités sont des déclarations de l’éditeur, non des fonctions testées. La recherche d’un débogueur Bluetooth après les applications Sony est le chaînon rapporté par l’auteur entre le casque et le catalogue.
- [Autorisations Bluetooth, Android Developers](https://developer.android.com/develop/connectivity/bluetooth/bt-permissions?hl=fr) : les autorisations de découverte et de connexion aux périphériques proches sont normales pour certains outils Bluetooth. Elles ne démontrent ni innocuité ni malveillance.
- [Lee et al., étude et publication CHI 2025, Microsoft Research](https://www.microsoft.com/en-us/research/publication/the-impact-of-generative-ai-on-critical-thinking-self-reported-reductions-in-cognitive-effort-and-confidence-effects-from-a-survey-of-knowledge-workers/) : 319 travailleurs du savoir interrogés, résultats déclaratifs associatifs et non démonstration d’un déclin causal.
- [ElevenLabs, bonnes pratiques Eleven v4](https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices) et [guide des pauses](https://elevenlabs.io/blog/how-to-add-pauses-in-ai-voiceover) : narration dirigée par balises audio entre crochets, pas par SSML. 

Les trois hypothèses (malveillance, production individuelle assistée par IA, entreprise industrialisant la production assistée par IA) restent indéterminées quant aux intentions et aux procédés effectifs. Elles ne sont pas mutuellement exclusives. La présence d'une société dans la fiche établit une identité déclarée, pas le nombre de ses membres. Les fiches Google Play ont été revérifiées le 2 janvier ; le débogueur, Mermaid Live Editor, SQLZoo, Item Tracker et Mumble Voip figurent bien dans le catalogue. Aucun APK n'a été exécuté ni audité au cours de cette nouvelle vérification.
