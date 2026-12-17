# WebSocket Værktøj — Fiche Boutique (Français / FR)

> **Chrome Web Store (conforme Yellow Argon)** et **Microsoft Edge Add-ons** (Français · `fr`).  
> Rédigée en langage naturel, sans accumulation de mots-clés ni répétition de listes de protocoles.

## Métadonnées de base
- **Nom :** `WebSocket Værktøj`
- **Version :** `2.9.0`
- **Catégorie :** `Developer Tools` (Outils de développement)
- **Site web :** `https://websocket.masb.dk/?lang=fr`
- **Fonctionnalités :** `https://websocket.masb.dk/features?lang=fr`
- **Rapport de sécurité :** `https://websocket.masb.dk/security?lang=fr`
- **Politique de confidentialité :** `https://websocket.masb.dk/privacy?lang=fr`

---

## Description courte (123 / 132 caractères)
```text
Inspectez, simulez et déboguez vos connexions WebSocket dans DevTools avec une vue JSON interactive et un mode 100 % local.
```

---

## Description longue (Chrome Web Store & Microsoft Edge Add-ons)
```text
WebSocket Værktøj est une extension de navigateur dédiée à la surveillance, l'inspection et au débogage des connexions WebSocket directement dans Google Chrome et Microsoft Edge. Conçue pour les développeurs et les équipes QA, elle offre une vue claire sur l'ouverture des connexions temps réel, l'échange des messages dans les deux sens et la réaction des applications face à des charges utiles personnalisées ou des pannes réseau. L'ensemble réunit une popup rapide dans la barre d'outils et un panneau DevTools complet.

L'extension fonctionne sur les pages HTTP et HTTPS, y compris dans les iframes intégrées, et commence la capture dès le chargement de la page afin de ne manquer aucun handshake initial avant même d'ouvrir DevTools. Par mesure de sécurité, la surveillance est totalement désactivée par défaut sur tous les sites web. Vous autorisez explicitement dans la popup les hôtes de développement ou de préproduction souhaités, et l'observateur ne s'active que sur ces domaines approuvés via un canal de communication privé et isolé.

Dans le panneau DevTools, le trafic entrant et sortant est présenté clairement avec le contexte de chaque frame afin d'identifier immédiatement l'origine de chaque connexion. Les messages structurés s'ouvrent dans un arbre d'objets JSON interactif et pliable capable de développer automatiquement les chaînes JSON imbriquées, avec bascule instantanée vers une vue texte formatée incluant recherche et copie rapide. L'inspecteur décode également les principaux protocoles de messagerie temps réel, les trames compressées et les messages binaires sans schéma en aperçus lisibles, tout en appliquant des limites de taille et de temps pour préserver la fluidité du navigateur.

Pour accélérer le diagnostic quotidien, vous pouvez filtrer et regrouper les messages par direction, par expression régulière ou selon un champ précis. Le panneau associe automatiquement requêtes sortantes et réponses entrantes afin d'afficher la latence en direct et de repérer les délais dépassés. Une vue comparative visuelle met en évidence les champs ajoutés, modifiés ou supprimés entre deux trames. Les messages heartbeat répétitifs sont regroupés dans une barre de santé compacte, les codes de fermeture sont traduits en langage clair et les métriques de débit signalent immédiatement l'ouverture involontaire de connexions en double.

Pour tester la gestion d'erreurs sans modifier ni redémarrer votre serveur, WebSocket Værktøj intègre des outils de simulation isolés à l'onglet actif. Mettez en pause des trames ciblées pour modifier leur contenu avant transmission, appliquez des règles de réécriture temporaires ou envoyez et simulez des messages depuis la console flottante. Vos messages récurrents peuvent être enregistrés en favoris pour un rejeu en un clic. Vous pouvez également bloquer le trafic entrant ou sortant, ouvrir des connexions de test manuelles et simuler des fermetures serveur, de la latence ou des coupures réseau localement.

Enfin, l'extension simplifie le partage en équipe et la vérification des structures de données. Générez des définitions de types et des schémas à partir du trafic observé — uniquement la structure, sans jamais inclure de valeurs brutes — et recevez une alerte en cas de changement de format. Les sessions enregistrées s'exportent avec masquage automatique des jetons d'authentification et informations sensibles, puis peuvent être rejouées hors ligne selon le rythme d'origine. Lors des pics de trafic intenses, un disjoncteur intégré protège automatiquement les performances du navigateur.

Fonctionnalités clés :
- Panneau DevTools dédié et popup pour l'inspection WebSocket en direct sur pages HTTP/HTTPS et iframes.
- Désactivé par défaut avec liste explicite de sites autorisés et canal de commande privé isolé.
- Arbre d'objets JSON interactif, vue code formatée et décodage lisible des trames structurées, compressées et binaires.
- Filtrage en direct, recherche par expression régulière, groupement par champ et disposition divisée modulable.
- Association automatique requête-réponse avec mesure de latence et comparaison visuelle des changements d'état.
- Regroupement compact des heartbeats, explication des codes de fermeture, graphiques de débit et détection des connexions en double.
- Points d'arrêt en direct, règles de réécriture temporaires, simulateur flottant, favoris enregistrés, blocage du trafic et simulation locale de pannes réseau.
- Génération de types et schémas avec alertes de dérive, plus export de session nettoyé pour relecture hors ligne.

Comment ça fonctionne :
1. Après installation, l'extension reste inactive sur l'ensemble des sites web tant que vous ne l'activez pas.
2. Ouvrez la popup de la barre d'outils, activez l'extension et ajoutez l'hôte de développement ou de test à surveiller (par exemple localhost:3000).
3. Rechargez l'onglet afin que l'observation démarre dès le début du chargement de la page.
4. Ouvrez DevTools (F12) et sélectionnez l'onglet « WebSocket Værktøj » pour consulter les connexions actives et fermées ainsi que leurs messages.
5. Inspectez, filtrez, comparez ou simulez vos messages et conditions réseau dans le panneau ; la fermeture de DevTools réinitialise automatiquement les points d'arrêt, blocages et simulations actifs.

Confidentialité et sécurité :
WebSocket Værktøj fonctionne 100 % localement dans votre navigateur et est open source sous licence MIT. Aucun serveur externe, aucun suivi et aucune télémétrie ne sont utilisés : vos données WebSocket ne quittent jamais votre poste. L'accès aux pages s'active uniquement sur les hôtes explicitement approuvés dans les sites autorisés, et seuls vos réglages locaux, favoris enregistrés et historiques d'hôtes nettoyés sont conservés dans le stockage du navigateur. La politique de confidentialité et le rapport de sécurité sont disponibles sur https://websocket.masb.dk/privacy?lang=fr et https://websocket.masb.dk/security?lang=fr.
```
