# WebSocket Værktøj — Fiche Boutique (Français / FR)

> Prêt pour le **Chrome Web Store** et **Microsoft Edge Add-ons** (Français · `fr`).  
> Contient la **Description courte** (≤ 132 caractères) et la **Description longue** (présentation complète v2.9.0 : architecture, 21 fonctionnalités, fonctionnement et confidentialité).

## Métadonnées de base
- **Nom :** `WebSocket Værktøj`
- **Version :** `2.9.0`
- **Catégorie :** `Developer Tools` (Outils de développement)
- **Site web :** `https://websocket.masb.dk/?lang=fr`
- **Fonctionnalités :** `https://websocket.masb.dk/features?lang=fr`
- **Rapport de sécurité :** `https://websocket.masb.dk/security?lang=fr`
- **Politique de confidentialité :** `https://websocket.masb.dk/privacy?lang=fr`

---

## Description courte (124 / 132 caractères)
```text
Inspectez vos WebSockets dans DevTools : arbre JSON, RTT, diff d'état, points d'arrêt live, chaos, schémas TS — 100 % local.
```

---

## Description longue (Chrome Web Store & Microsoft Edge Add-ons)
```text
WebSocket Værktøj est une extension de navigateur spécialisée et durcie pour la surveillance, l'inspection, la simulation et le débogage du trafic WebSocket directement dans Google Chrome et Microsoft Edge. Conçue pour les développeurs, les ingénieurs QA et les équipes techniques, elle offre une visibilité complète sur la création des connexions WebSocket, l'évolution des messages et des états en temps réel, ainsi que la résilience des applications face à la latence, aux pertes de paquets, aux dérives de schéma ou aux charges utiles personnalisées. L'extension réunit chaque étape dans un seul flux cohérent : une popup rapide pour les actions courantes et la liste des sites autorisés, un panneau DevTools dédié pour l'analyse approfondie, un service worker en arrière-plan pour la coordination isolée par onglet et un proxy injecté au plus près des objets WebSocket natifs du navigateur.

L'extension fonctionne sur les pages HTTP et HTTPS — y compris dans le document principal et toutes les iframes — et capture les connexions dès document_start afin de ne jamais manquer les premiers handshakes ni les trames d'authentification, même avant d'ouvrir DevTools. À chaque chargement de page, une politique de sécurité fail-closed stricte s'applique : la capture est DÉSACTIVÉE par défaut sur tous les sites web et le proxy WebSocket n'est injecté que sur les hôtes, ports ou sous-domaines (ex. localhost:3000 ou *.staging.app) explicitement ajoutés à votre liste « Sites autorisés » dans la popup. Toutes les commandes entre le contexte de la page et l'extension transitent par un MessageChannel privé isolé des scripts de la page, et chaque événement conserve son contexte de frame (URL source et badge iframe) pour clarifier immédiatement les applications comportant plusieurs sockets simultanées.

L'inspection lisible des données est au cœur du panneau. WebSocket Værktøj affiche les trames sous forme d'arbre d'objets JSON interactif et pliable avec décodage automatique des chaînes JSON imbriquées ou doublement encodées, et permet de basculer instantanément vers une vue CodeMirror complète avec recherche (Ctrl/Cmd+F), retour à la ligne et copie en un clic. Au-delà du JSON classique, des décodeurs conscients des protocoles reconnaissent et décodent automatiquement Socket.IO, SignalR, GraphQL-WS, JSON-RPC, MessagePack, CBOR et les flux gzip/deflate (protégés contre les bombes de décompression), ainsi que les trames Protobuf binaires sans schéma (ArrayBuffer, Uint8Array, Base64 et Hex) sans fichier .proto grâce à un quadruple budget anti-DoS. Les flux de messages peuvent être filtrés en direct par direction (Entrant/Sortant), recherchés en texte brut ou /regex/flags, inversés, triés par horodatage et regroupés par n'importe quel champ JSON (ex. requestId ou orderId) en disposition divisée verticale ou horizontale.

Pour un diagnostic encore plus fin, l'extension associe automatiquement requêtes sortantes et réponses entrantes (via id, requestId, correlationId ou accusés Socket.IO) afin d'afficher la latence RTT en millisecondes et de signaler les timeouts. Le Diff d'état JSON compare deux messages quelconques — ou effectue un diff automatique avec la trame précédente du même type d'événement — en mettant en évidence les champs ajoutés, modifiés et supprimés avec copie en un clic du patch JSON RFC 6902. Le Repli intelligent des heartbeats regroupe les ping/pong répétitifs dans une barre de santé compacte, alerte sur les connexions zombies silencieuses et explique chaque code de fermeture RFC 6455 (1000–4999). Parallèlement, les métriques en direct suivent msg/s, Ko/s, une sparkline SVG sur 60 secondes et les événements principaux en mémoire O(1) bornée, tandis que le détecteur de doublons signale immédiatement les fuites de sockets ou les abonnements redondants.

Pour tester les cas limites et la tolérance aux pannes sans modifier ni redémarrer votre backend, WebSocket Værktøj propose des contrôles actifs complets. Mettez en pause les trames correspondantes grâce aux Points d'arrêt live pour éditer le JSON avant envoi ou rejet, ou exécutez des règles de réécriture isolées par onglet avec TTL de 60 secondes et libération automatique. Le Simulateur de messages flottant (Client ↔ Serveur) avec éditeur CodeMirror permet d'envoyer de vraies trames sortantes ou d'injecter localement des messages Serveur → Client simulés, et vous pouvez conserver un nombre illimité de favoris à rejouer en un clic. Depuis DevTools ou la popup, bloquez instantanément le trafic sortant et/ou entrant, ouvrez des connexions manuelles ws:// ou wss:// avec historique purgé des jetons, et simulez les codes de fermeture client/serveur (1000–4999) ou les événements d'erreur. Le module Chaos WebSocket permet d'injecter latence, gigue, perte de paquets, blocages zombies silencieux et tempêtes de reconnexion 1006 strictement isolés à l'onglet actif avec réinitialisation automatique à la fermeture.

Enfin, la version 2.9.0 facilite la collaboration d'équipe et la validation des contrats de données. Générez des interfaces TypeScript et des schémas JSON (Draft 2020-12) en un clic à partir du trafic en direct et recevez des alertes de dérive de schéma dès qu'une structure change — uniquement les types, jamais aucune valeur brute. Enregistrez et exportez vos sessions en .wsv.json ou Markdown avec masquage automatique des JWT, jetons Bearer, clés API et mots de passe activé par défaut, puis rejouez localement hors ligne les flux entrants avec leur timing d'origine. Un disjoncteur intégré protège les performances du navigateur lors des pics de trafic extrêmes, et toute l'interface est embarquée localement en danois, anglais, allemand et français.

Fonctionnalités clés :
- Panneau DevTools dédié et popup pour la surveillance WebSocket temps réel sur pages HTTP et HTTPS, iframes incluses.
- Architecture sécurité fail-closed « Sites autorisés » (DÉSACTIVÉE par défaut) avec MessageChannel privé isolé des scripts de la page.
- Arbre d'objets JSON interactif & vue CodeMirror avec décodage automatique du JSON imbriqué ou doublement encodé.
- Décodeurs conscients des protocoles pour Socket.IO, SignalR, GraphQL-WS, JSON-RPC, MessagePack, CBOR, gzip/deflate et Protobuf binaire sans schéma.
- Filtrage en direct, recherche /regex/flags, inversion, groupement par champ JSON et disposition divisée verticale/horizontale.
- Corrélation Requête ↔ Réponse avec RTT (ms), Diff d'état JSON (export Patch RFC 6902) et repli intelligent des heartbeats avec diagnostic des codes RFC 6455.
- Détecteur de connexions dupliquées, métriques temps réel (msg/s, Ko/s, sparkline SVG 60s, top événements) en mémoire O(1) et disjoncteur de fort trafic.
- Points d'arrêt live & règles de réécriture (TTL 60s et libération auto), simulateur flottant Client ↔ Serveur, favoris illimités et rejeu en 1 clic.
- Blocage du trafic en temps réel (sortant/entrant), connexions manuelles ws:// et wss://, simulation d'événements système (1000–4999 & erreurs) et injection de pannes Chaos par onglet.
- Inférence TypeScript / JSON Schema en 1 clic avec alertes de dérive, plus export nettoyé (.wsv.json / Markdown) et relecture hors ligne.
- Interface embarquée en 4 langues : Danois, Anglais, Allemand et Français.

Comment ça fonctionne :
1. Après installation, l'extension reste DÉSACTIVÉE par défaut sur tous les sites (fail-closed) afin de protéger vos sessions sensibles.
2. Cliquez sur l'icône de l'extension, activez-la et ajoutez vos hôtes de développement ou de préproduction (ex. localhost:3000 ou *.staging.app) dans « Sites autorisés ».
3. Rechargez l'onglet : le content script vérifie la liste blanche dès document_start et ouvre un MessageChannel privé avec le proxy WebSocket de la page.
4. Ouvrez DevTools (F12) et sélectionnez l'onglet « WebSocket Værktøj » pour consulter toutes les connexions actives, fermées et iframes ainsi que les messages déjà capturés.
5. Inspectez les trames dans l'arbre JSON ou CodeMirror, suivez le RTT en direct, comparez les états avec le diff JSON et surveillez santé, métriques et alertes de doublons.
6. Utilisez les points d'arrêt live, les règles de réécriture, le simulateur flottant, les favoris, le blocage, les événements système ou les profils Chaos pour tester votre gestion d'erreurs localement.
7. Exportez des sessions automatiquement masquées (.wsv.json / Markdown) ou générez vos interfaces TypeScript et schémas JSON en un clic ; la fermeture de DevTools réinitialise automatiquement points d'arrêt, chaos et blocages.

Confidentialité & Sécurité :
WebSocket Værktøj est 100 % local et open source (MIT). Aucun serveur externe, aucun suivi, aucune publicité et aucune télémétrie : vos données WebSocket ne quittent jamais votre navigateur. L'accès aux pages ne s'active que sur les hôtes explicitement approuvés dans « Sites autorisés », et seuls les préférences, favoris enregistrés et historiques d'hôtes nettoyés sont stockés localement dans le navigateur. La politique de confidentialité et les preuves de sécurité des 21 fonctionnalités sont consultables sur https://websocket.masb.dk/privacy?lang=fr et https://websocket.masb.dk/security?lang=fr.
```
