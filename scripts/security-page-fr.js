// Comprehensive 2000+ word French (FR) security audit & architecture dossier for /security

export const SECURITY_FR = `      <section class="sec-hero">
        <div class="eyebrow">
          <span class="eyebrow-dot"></span>
          <span>Rapport de sécurité vérifiable indépendamment · v2.9.0 · Manifest V3 · Open Source (MIT)</span>
        </div>
        <h1>Audit de Sécurité Complet, Modèle de Menace &amp; Documentation de Durcissement</h1>
        <p class="sec-hero-sub">
          Une analyse approfondie, transparente et entièrement vérifiable de l'architecture de sécurité, des frontières
          de confiance, des permissions Manifest V3, du cycle de vie mémoire et disque, des vulnérabilités corrigées,
          des garanties de sécurité pour les 21 fonctionnalités (<code>v1.0.0</code>–<code>v2.9.0</code>) ainsi que des
          risques résiduels honnêtes lors de l'utilisation de <strong>WebSocket Værktøj</strong> en développement courant
          ou sur des postes sensibles et isolés (air-gap).
        </p>

        <div class="sec-meta-bar">
          <span><strong>Version :</strong> 2.9.0 (entièrement durcie)</span>
          <span><strong>Base de durcissement :</strong> <code>afb6d3e</code> → <code>v2.9.0</code></span>
          <span><strong>Mis à jour :</strong> Décembre 2026</span>
          <span><strong>Périmètre :</strong> <code>src/</code>, <code>manifest.json</code>, 21 fonctions &amp; dépendances</span>
          <span><strong>Statut des tests :</strong> 80 / 80 tests réussis (23 suites)</span>
        </div>

        <div class="sec-kpi-grid">
          <div class="sec-kpi">
            <span class="sec-kpi-val">0</span>
            <span class="sec-kpi-label">Appel réseau externe, télémétrie, suivi ou script distant dans tout le code</span>
          </div>
          <div class="sec-kpi">
            <span class="sec-kpi-val">0</span>
            <span class="sec-kpi-label">Vulnérabilité dans les dépendances de production (<code>npm audit --omit=dev</code>)</span>
          </div>
          <div class="sec-kpi">
            <span class="sec-kpi-val accent">OFF</span>
            <span class="sec-kpi-label">État par défaut (fail-closed) avec liste <strong>Sites autorisés</strong> vide</span>
          </div>
          <div class="sec-kpi">
            <span class="sec-kpi-val">80/80</span>
            <span class="sec-kpi-label">Tests automatisés réussis sur 23 suites — incluant sécurité &amp; anti-DoS</span>
          </div>
          <div class="sec-kpi">
            <span class="sec-kpi-val accent">0 XSS</span>
            <span class="sec-kpi-label">Zéro <code>innerHTML</code>, <code>eval</code> ou <code>new Function</code> + CSP MV3 stricte</span>
          </div>
        </div>
      </section>

      <section class="sec-section">
        <h2>1. Synthèse &amp; Philosophie de Sécurité</h2>
        <p>
          Toute extension de navigateur capable d'inspecter, de filtrer, de rejouer ou d'intercepter des trames WebSocket
          opère directement à la frontière sensible entre des pages web non fiables et l'espace DevTools local du
          développeur. Dans les extensions classiques de débogage, les failles critiques se concentrent systématiquement
          sur cinq points : (1) injection inconditionnelle sur tous les sites dès l'installation, (2) fuite des trames
          capturées ou acceptation de commandes non authentifiées via <code>window.postMessage</code>, (3) rétention
          illimitée de trafic en clair dans la RAM d'arrière-plan ou sur le disque, (4) télémétrie cachée ou chargement
          de scripts CDN tiers, et (5) décodeurs binaires ou fonctions d'export non bornés susceptibles de geler les
          onglets ou de divulguer des jetons d'authentification.
        </p>
        <p>
          <strong>WebSocket Værktøj</strong> a été audité ligne par ligne et conçu autour de quatre principes
          non négociables : <strong>fail-closed par défaut</strong>, <strong>isolation stricte par processus et par onglet</strong>,
          <strong>zéro communication réseau externe</strong> et <strong>preuves automatisées par tests de régression</strong>.
          Sur tout site qui ne figure pas explicitement dans votre liste blanche — et chaque fois que l'interrupteur
          principal est sur OFF — le proxy de page n'est jamais injecté et l'objet natif <code>window.WebSocket</code>
          reste 100% intact. Lorsqu'elle est activée sur un hôte de développement autorisé, l'extension opère strictement
          dans la même frontière locale que les DevTools intégrés de Chrome et Edge (F12 → Réseau → WS), tout en offrant
          un masquage automatique des secrets à l'export plus sûr que les fichiers HAR natifs.
        </p>
      </section>

      <section class="sec-section">
        <h2>2. Frontières de Confiance, Contextes d'Exécution &amp; Flux de Données</h2>
        <p>
          Pour faciliter tout audit indépendant, l'extension sépare strictement ses responsabilités sur quatre contextes
          d'exécution cloisonnés, sans aucune surface de contrôle globale exposée aux pages web :
        </p>
        <div class="sec-arch-grid">
          <div class="sec-arch-card">
            <h3>A. Monde MAIN de la page (<code>src/content/injected.js</code>)</h3>
            <p>
              Injecté <strong>uniquement</strong> si <code>websocket-proxy-enabled === true</code> <strong>et</strong> si
              l'hôte correspond à votre liste explicite <code>websocket-allowed-sites</code>. Enveloppe le
              <code>window.WebSocket</code> natif dans une IIFE fermée sans aucun hook global de débogage
              (<code>window.websocketProxyDebug</code> et <code>ws._proxyControl</code> n'existent pas). Applique un
              disjoncteur en cas de trafic extrême ainsi qu'un quadruple budget anti-DoS sur le décodage Protobuf sans
              schéma.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>B. Content Script en monde isolé (<code>src/content/content.js</code>)</h3>
            <p>
              S'exécute dans le monde JavaScript isolé de Chrome/Edge afin qu'aucun script de page ne puisse appeler
              <code>chrome.runtime</code>. Lit la configuration dans <code>chrome.storage.local</code> dès
              <code>document_start</code> et s'arrête immédiatement sans toucher au DOM si l'extension est désactivée ou
              si l'hôte n'est pas autorisé. Sur un site autorisé, génère un jeton cryptographique unique de 128 bits via
              <code>crypto.getRandomValues</code> pour établir le canal privé.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>C. Pont privé <code>MessageChannel</code> 128 bits</h3>
            <p>
              <code>injected.js</code> lit puis efface immédiatement l'attribut du jeton sur la balise script du DOM,
              crée un <code>MessageChannel</code> privé et transfère <code>port2</code> une seule fois vers la valeur
              exacte de <code>window.location.origin</code>. Toutes les trames WebSocket et commandes de contrôle
              transitent ensuite exclusivement par ce <code>MessagePort</code> privé — jamais par
              <code>window.postMessage(..., "*")</code>. En mode MessageChannel, aucun écouteur
              <code>window.addEventListener("message")</code> n'est enregistré.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>D. Service Worker (<code>src/background/background.js</code>)</h3>
            <p>
              Routeur en RAM strictement isolé par onglet. Chaque connexion et trame est associée à son
              <code>tabId</code> d'origine. <code>forwardToDevTools</code> et <code>get-existing-data</code> appliquent
              un filtrage serveur strict par <code>tabId</code>. Les commandes privilégiées (simulation, blocage, points
              d'arrêt, chaos, connexion manuelle, événements système) sont refusées dès que <code>sender.tab</code> est
              présent. Les onglets fermés sont purgés immédiatement via <code>chrome.tabs.onRemoved</code> et le tampon
              circulaire est plafonné à <code>10 000</code> événements.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>E. Panneau DevTools &amp; Popup (<code>panel.jsx</code>, <code>popup.jsx</code>)</h3>
            <p>
              Exécutés en tant que pages d'extension isolées sous CSP MV3 stricte (<code>script-src 'self'; object-src 'self'</code>).
              Tous les outils d'analyse (arbre JSON, diff, corrélation, repli heartbeat, décodeurs de protocoles,
              détecteur de doublons, sparkline SVG, inférence de schéma et export nettoyé) fonctionnent en RAM React
              locale sans modifier la page. La fermeture de DevTools (<code>port.onDisconnect</code>) déclenche
              automatiquement <code>reset-proxy-state</code> pour lever blocages, points d'arrêt et chaos.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>F. Moteur de Liste Blanche Fail-Closed (<code>src/utils/allowedSites.js</code>)</h3>
            <p>
              Normalise les motifs utilisateur (ex. <code>localhost:3000</code>, <code>api.example.com</code>,
              <code>*.dev.interne</code>) et rejette les schémas hors HTTP(S). Les ports sont comparés exactement afin
              que <code>localhost:3000</code> ne corresponde jamais à <code>localhost:8080</code>, et les jokers de
              sous-domaine imposent une frontière de point pour bloquer l'usurpation de préfixe comme
              <code>evil-example.com</code>.
            </p>
          </div>
        </div>
      </section>

      <section class="sec-section">
        <h2>3. Audit Complet des Permissions Manifest V3 &amp; de la CSP</h2>
        <p>
          Chaque déclaration de <code>src/manifest.json</code> est réduite au minimum technique nécessaire pour capturer
          les poignées de main WebSocket dès le chargement initial :
        </p>
        <div class="sec-table-wrap">
          <table class="sec-table">
            <thead>
              <tr>
                <th>Champ Manifest</th>
                <th>Valeur déclarée</th>
                <th>Finalité technique &amp; garde-fou</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>permissions</code></td>
                <td><code>["activeTab", "storage"]</code></td>
                <td><code>activeTab</code> ne lit l'URL de l'onglet actif que lorsque vous ouvrez la popup pour l'ajout en 1 clic. <code>storage</code> stocke uniquement l'interrupteur ON/OFF et votre liste blanche en local — jamais les messages WebSocket. Zéro permission <code>cookies</code>, <code>webRequest</code>, <code>debugger</code>, <code>tabs</code> ou <code>clipboardWrite</code>.</td>
              </tr>
              <tr>
                <td><code>host_permissions</code></td>
                <td><code>["http://*/*", "https://*/*"]</code></td>
                <td>Permet de déboguer n'importe quel port local ou domaine de staging sans recompiler. Contrôlé en mode fail-closed par <code>allowedSites.js</code> et restreignable dans un build interne d'entreprise ou via <code>chrome://extensions</code> → Accès aux sites.</td>
              </tr>
              <tr>
                <td><code>content_scripts</code></td>
                <td><code>run_at: "document_start"</code>, <code>all_frames: true</code></td>
                <td>Garantit la capture des handshakes précoces (iframes incluses) sur les sites <em>autorisés</em> avant l'ouverture des sockets par la page. Sur les sites non autorisés, <code>content.js</code> quitte immédiatement sans rien injecter.</td>
              </tr>
              <tr>
                <td><code>web_accessible_resources</code></td>
                <td><code>injected.js</code>, <code>icons/**/*</code>, <code>i18n-key-mapping.json</code></td>
                <td>Requis par MV3 pour charger le proxy MAIN-world sur les sites autorisés et le mappage local des langues. Ne contient que des ressources statiques sans aucune donnée utilisateur.</td>
              </tr>
              <tr>
                <td><code>content_security_policy</code></td>
                <td><code>script-src 'self'; object-src 'self'</code></td>
                <td>Politique imposée par le navigateur interdisant tout script inline, <code>eval()</code>, <code>new Function()</code>, script <code>data:</code> et domaine distant sur toutes les pages de l'extension.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="sec-section">
        <h2>4. Inventaire Complet de la Mémoire (RAM) &amp; du Stockage Disque</h2>
        <p>
          Pour les organisations soumises à des exigences strictes de classification et d'effacement, voici chaque endroit
          où des données transitent en mémoire vive ou persistent localement dans le profil du navigateur :
        </p>
        <div class="sec-table-wrap">
          <table class="sec-table">
            <thead>
              <tr>
                <th>Emplacement / Clé</th>
                <th>Support</th>
                <th>Contenu &amp; sensibilité</th>
                <th>Protection &amp; cycle de purge</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Tampon <code>background.js</code></td>
                <td>RAM éphémère uniquement</td>
                <td>Événements WebSocket capturés sur les onglets autorisés activement surveillés.</td>
                <td>Plafonné à <code>10 000</code> événements ; isolé par <code>tabId</code> ; purgé immédiatement via <code>chrome.tabs.onRemoved</code> ou Effacer. Jamais écrit sur disque.</td>
              </tr>
              <tr>
                <td>État React DevTools</td>
                <td>RAM éphémère uniquement</td>
                <td>Liste des trames, index de corrélation, diffs, métriques, AST de schéma et points d'arrêt.</td>
                <td>Existe uniquement lorsque DevTools est ouvert ; détruit à la fermeture ou au clic sur Effacer. Le groupement utilise un cache <code>WeakMap</code> sans fuite mémoire.</td>
              </tr>
              <tr>
                <td><code>chrome.storage.local</code> :<br /><code>websocket-proxy-enabled</code></td>
                <td>Disque local (profil)</td>
                <td>Booléen principal (<code>false</code> par défaut).</td>
                <td>Aucune donnée métier. Zéro synchronisation cloud (<code>local</code>, jamais <code>sync</code>).</td>
              </tr>
              <tr>
                <td><code>chrome.storage.local</code> :<br /><code>websocket-allowed-sites</code></td>
                <td>Disque local (profil)</td>
                <td>Motifs hôte/port/joker ajoutés explicitement par l'utilisateur (<code>[]</code> par défaut).</td>
                <td>Supprimables en 1 clic dans la popup. Ne contient ni messages ni jetons.</td>
              </tr>
              <tr>
                <td><code>localStorage</code> :<br /><code>websocket-connection-history</code></td>
                <td>Disque local (profil)</td>
                <td>Au maximum 3 URL manuelles <code>ws://</code>/<code>wss://</code> récentes.</td>
                <td><code>wsHistoryService.sanitizeUrlForStorage()</code> supprime automatiquement <code>user:pass@</code> et plus de 20 paramètres sensibles (<code>token</code>, <code>jwt</code>, <code>api_key</code>, <code>secret</code>, <code>password</code>, <code>sid</code>, etc.) avant sauvegarde.</td>
              </tr>
              <tr>
                <td><code>localStorage</code> :<br /><code>websocket-favorites</code></td>
                <td>Disque local (profil)</td>
                <td>Uniquement les messages explicitement étoilés par l'utilisateur.</td>
                <td>100% opt-in manuel (rien n'est sauvé automatiquement) ; supprimables individuellement. Ne mettez pas de secrets de production en favoris.</td>
              </tr>
              <tr>
                <td><code>localStorage</code> :<br /><code>websocket-message-layout</code> &amp; langue</td>
                <td>Disque local (profil)</td>
                <td>Préférences d'interface uniquement (<code>"vertical"</code>/<code>"horizontal"</code> et code langue 2 lettres).</td>
                <td>Aucune charge utile, recherche ou URL enregistrée.</td>
              </tr>
              <tr>
                <td>Exports utilisateur (JSON / MD)</td>
                <td>Fichier local (Téléchargements)</td>
                <td>Écrit uniquement après clic volontaire sur Exporter.</td>
                <td>Le masquage automatique des secrets (<code>sanitizer.js</code>) est <strong>ACTIVÉ par défaut</strong> (JWT, Bearer, clés API, clés JSON sensibles et jetons d'URL).</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="sec-section">
        <h2>5. Audit Initial v2.0.0 — Les 8 Vulnérabilités Identifiées &amp; Corrigées</h2>
        <p>
          Avant la sortie de la version <code>v2.0.0</code>, un audit interne complet a révélé 8 faiblesses concrètes
          touchant l'injection de page, les canaux de messages, la gestion mémoire et l'historique d'URL. Toutes ont été
          corrigées définitivement dans le commit <code>afb6d3e</code> et verrouillées par des tests de régression :
        </p>
        <div class="sec-table-wrap">
          <table class="sec-table">
            <thead>
              <tr>
                <th>ID &amp; Gravité</th>
                <th>Constat (avant durcissement)</th>
                <th>Correction permanente appliquée</th>
                <th>Statut &amp; Preuve</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>CRIT-01</strong><br /><span class="sec-badge sec-badge-crit">Critique</span></td>
                <td><code>window.addEventListener("message")</code> non authentifié dans <code>injected.js</code> sans vérifier <code>event.source</code> ni <code>event.origin</code>. Une iframe cross-origin pouvait bloquer le trafic ou ouvrir des sockets.</td>
                <td>Remplacé par un <code>MessageChannel</code> privé authentifié par jeton 128 bits ; aucun écouteur <code>window</code> n'est enregistré en mode MessageChannel. Le mode repli vérifie strictement <code>event.source === window</code> et <code>event.origin</code>.</td>
                <td><span class="sec-badge sec-badge-fixed">Corrigé</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>CRIT-02</strong><br /><span class="sec-badge sec-badge-crit">Critique</span></td>
                <td>Les trames capturées étaient diffusées via <code>window.postMessage(..., "*")</code>, exposant le trafic aux scripts tiers sur la même page.</td>
                <td>Toutes les trames et lots passent exclusivement par le <code>MessagePort</code> privé. Zéro trame WebSocket ne touche <code>window.postMessage</code>.</td>
                <td><span class="sec-badge sec-badge-fixed">Corrigé</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>CRIT-03</strong><br /><span class="sec-badge sec-badge-crit">Critique</span></td>
                <td>Les globales <code>window.websocketProxyDebug</code> et <code>ws._proxyControl</code> donnaient à tout script de la page l'accès aux sockets actifs et à <code>originalSend</code>.</td>
                <td>Les deux hooks globaux de débogage ont été entièrement supprimés d'<code>injected.js</code>.</td>
                <td><span class="sec-badge sec-badge-fixed">Corrigé</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>HIGH-01</strong><br /><span class="sec-badge sec-badge-high">Élevée</span></td>
                <td>La surveillance était activée par défaut sur tous les sites <code>http://*/*</code> et <code>https://*/*</code> même sans DevTools ouvert.</td>
                <td>État par défaut passé à <strong>OFF</strong> (fail-closed) avec liste <strong>Sites autorisés</strong> vide et validation stricte hôte/port/joker.</td>
                <td><span class="sec-badge sec-badge-fixed">Corrigé</span><br /><code>allowedSites.test.js</code></td>
              </tr>
              <tr>
                <td><strong>HIGH-02</strong><br /><span class="sec-badge sec-badge-high">Élevée</span></td>
                <td>Rétention RAM illimitée dans <code>background.js</code>, absence de purge à la fermeture d'onglet et ping keep-alive de 15 s.</td>
                <td>Purge immédiate via <code>chrome.tabs.onRemoved</code>, plafond de <code>10 000</code> événements et suppression du ping de 15 s.</td>
                <td><span class="sec-badge sec-badge-fixed">Corrigé</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>MED-01</strong><br /><span class="sec-badge sec-badge-med">Moyenne</span></td>
                <td>Absence de filtrage serveur par <code>tabId</code> dans <code>get-existing-data</code> / <code>forwardToDevTools</code> et commandes privilégiées non refusées aux content scripts.</td>
                <td>Filtrage serveur strict par <code>tabId</code> dans <code>background.js</code> et rejet des commandes privilégiées si <code>sender.tab</code> est défini.</td>
                <td><span class="sec-badge sec-badge-fixed">Corrigé</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>MED-02</strong><br /><span class="sec-badge sec-badge-med">Moyenne</span></td>
                <td>Les URL WebSocket manuelles (souvent porteuses de jetons) étaient enregistrées telles quelles dans <code>localStorage</code>.</td>
                <td><code>sanitizeUrlForStorage()</code> supprime <code>user:pass@</code> et les paramètres sensibles avant écriture.</td>
                <td><span class="sec-badge sec-badge-fixed">Corrigé</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>LOW-01</strong><br /><span class="sec-badge sec-badge-low">Faible</span></td>
                <td>Les URL complètes avec paramètres étaient journalisées dans <code>console.log</code> lors des navigations SPA.</td>
                <td>Tous les <code>console.log</code> d'URL ont été supprimés d'<code>injected.js</code>.</td>
                <td><span class="sec-badge sec-badge-fixed">Corrigé</span><br /><code>injected.js</code></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="sec-section">
        <h2>6. Garanties de Sécurité pour les 21 Fonctionnalités (v1.0.0 – v2.9.0)</h2>
        <p>
          Chacune des 11 fonctions fondatrices de <code>v1.0.0</code> ainsi que les fonctionnalités avancées jusqu'à
          <code>v2.9.0</code> repose sur son propre modèle de menace, ses bornes d'exécution et ses tests automatisés.
          Cliquez sur une fonctionnalité pour lire sa preuve de sécurité dédiée :
        </p>
        <div class="sec-table-wrap">
          <table class="sec-table">
            <thead>
              <tr>
                <th>Version &amp; Fonctionnalité</th>
                <th>Risque théorique principal</th>
                <th>Garde-fou appliqué dans le code</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>v1.0.0</code> · <a href="/features/realtime-monitoring-connections">Surveillance temps réel</a> &amp; <a href="/features/traffic-control-blocking">Blocage</a></td>
                <td>Fuite inter-onglets, saturation RAM ou déni de service cross-origin.</td>
                <td><code>MessageChannel</code> privé, isolation par <code>tabId</code>, plafond 10 000, <code>chrome.tabs.onRemoved</code>, disjoncteur et réinitialisation auto à la fermeture de DevTools.</td>
              </tr>
              <tr>
                <td><code>v1.0.0</code> · <a href="/features/json-object-tree">Arbre JSON</a>, <a href="/features/message-filtering-search">Filtre Regex</a> &amp; <a href="/features/json-message-grouping">Groupement</a></td>
                <td>XSS au rendu, débordement de pile JSON, crash regex ou fuite de cache.</td>
                <td><code>JSON.parse()</code> natif uniquement (plafond <code>depth &gt; 20</code>), zéro <code>innerHTML</code>/<code>eval</code>, regex en <code>try/catch</code> et cache <code>WeakMap</code>.</td>
              </tr>
              <tr>
                <td><code>v1.0.0</code> · <a href="/features/favorites-quick-replay">Favoris</a>, <a href="/features/floating-message-simulator">Simulateur</a>, <a href="/features/manual-websocket-connect">WS manuel</a> &amp; <a href="/features/system-events-simulation">Événements système</a></td>
                <td>Commandes d'envoi/fermeture falsifiées par la page, fuite de jetons URL ou fermeture bloquée.</td>
                <td>Toutes les commandes dans <code>privilegedTypes</code> (refusées aux content scripts), <code>MessagePort</code> privé, nettoyage d'URL, validation <code>ws:/wss:</code>, isolation des erreurs de callback et délai de sécurité de 5 s.</td>
              </tr>
              <tr>
                <td><code>v1.0.0</code> · <a href="/features/schemaless-protobuf-decoding">Protobuf sans schéma</a> &amp; <a href="/features/multi-language-support">i18n locale</a></td>
                <td>Gel CPU sur flux binaire arbitraire ou suivi via CDN de traduction.</td>
                <td>Quadruple budget (<code>MAX_PROTOBUF_DEPTH=5</code>, <code>64 Ko</code>/champ, <code>20 000</code> nœuds, <code>20 ms</code>, aperçu <code>100 Ko</code>) ; i18n 100% locale via <code>textContent</code>.</td>
              </tr>
              <tr>
                <td><code>v2.0.0</code> · <a href="/features/allowed-sites-monitoring">Sites autorisés &amp; Fail-Closed</a></td>
                <td>Capture accidentelle de portails sensibles malgré les permissions larges.</td>
                <td>OFF par défaut + liste blanche vide + correspondance stricte port et sous-domaine dans <code>allowedSites.js</code>.</td>
              </tr>
              <tr>
                <td><code>v2.1.0</code> · <a href="/features/request-response-correlation">Corrélation &amp; RTT</a></td>
                <td>Pollution de prototype (<code>__proto__</code>), fuites de minuteurs ou cartes non bornées.</td>
                <td>Bloque <code>__proto__</code>/<code>constructor</code>/<code>prototype</code>, impose <code>MAX_PATH_DEPTH</code> &amp; <code>MAX_PARSE_BYTES</code>, zéro minuteur (calcul paresseux) et bornes FIFO.</td>
              </tr>
              <tr>
                <td><code>v2.2.0</code> · <a href="/features/json-state-diffing">Diff d'état JSON</a></td>
                <td>XSS dans l'affichage des différences ou mutation involontaire des trames.</td>
                <td>100% lecture seule en RAM DevTools, nœuds texte React échappés et export RFC 6902 pur.</td>
              </tr>
              <tr>
                <td><code>v2.3.0</code> · <a href="/features/heartbeat-folding-close-codes">Repli Heartbeat &amp; Codes de fermeture</a></td>
                <td>Masquage de vraies trames applicatives ou requêtes RFC externes.</td>
                <td>Repli purement visuel dans DevTools (aucune perte de trame) + table locale statique RFC 6455.</td>
              </tr>
              <tr>
                <td><code>v2.4.0</code> · <a href="/features/protocol-aware-decoders">Décodeurs conscients des protocoles</a></td>
                <td>Allocation MessagePack/CBOR de 2^31 éléments, bombes Gzip ou pollution de prototype.</td>
                <td>Vérifie la taille des conteneurs face aux octets restants avant allocation, coupe les bombes Gzip à un plafond fixe et neutralise les clés dangereuses (<code>decoders.test.js</code>).</td>
              </tr>
              <tr>
                <td><code>v2.5.0</code> · <a href="/features/live-breakpoints-rewrite-rules">Points d'arrêt &amp; Réécriture</a></td>
                <td>Sockets gelés indéfiniment, règles falsifiées ou réécritures oubliées.</td>
                <td>Uniquement via <code>MessageChannel</code> privé (refusé aux content scripts), relâchement automatique de sécurité à 30 s et réinitialisation à la fermeture de DevTools.</td>
              </tr>
              <tr>
                <td><code>v2.6.0</code> · <a href="/features/chaos-fault-injection">Chaos WebSocket &amp; Pannes</a></td>
                <td>Tempêtes de délais/minuteurs ou mode zombie oublié sur un onglet actif.</td>
                <td><code>clampChaosConfig()</code> borne strictement chaque paramètre ; <code>reset-proxy-state</code> désactive chaos et zombie dès la fermeture de DevTools (<code>chaosProfiles.test.js</code>).</td>
              </tr>
              <tr>
                <td><code>v2.7.0</code> · <a href="/features/duplicate-connection-metrics">Doublons &amp; Métriques</a></td>
                <td>Risque XSS/supply-chain d'une bibliothèque graphique tierce ou historique non borné.</td>
                <td>Fenêtre glissante fixe en RAM et sparkline SVG pure sans aucune dépendance externe.</td>
              </tr>
              <tr>
                <td><code>v2.8.0</code> · <a href="/features/record-sanitize-offline-replay">Enregistrer, Nettoyer &amp; Relecture</a></td>
                <td>Fuite de secrets dans les journaux partagés, imports malveillants ou écritures serveur involontaires.</td>
                <td>Masquage automatique JWT/Bearer/clés API/jetons URL <strong>ACTIVÉ par défaut</strong> ; validation stricte à l'import ; la relecture hors ligne n'exécute <strong>que les trames entrantes par défaut</strong>.</td>
              </tr>
              <tr>
                <td><code>v2.9.0</code> · <a href="/features/schema-inference-drift-alerts">Inférence de Schéma &amp; Dérive</a></td>
                <td>Fuite de valeurs réelles dans le TypeScript généré ou injection de code via clés JSON malicieuses.</td>
                <td>N'émet <strong>que des types structurels</strong> (jamais de valeurs d'exécution), échappe les identifiants dangereux et bloque la pollution de prototype (<code>schemaInference.test.js</code>).</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="sec-section">
        <h2>7. Parité Navigateur : Pourquoi la Frontière Égale Chrome &amp; Edge</h2>
        <p>
          Un navigateur Chrome ou Edge standard avec ses <strong>DevTools natifs (F12 → Réseau → WS &amp; Console)</strong>
          permet déjà à l'utilisateur local de lire chaque trame WebSocket déchiffrée en RAM, de l'exporter en HAR sur le
          disque et d'exécuter du JavaScript pour envoyer, bloquer ou fermer des sockets.
          <strong>WebSocket Værktøj</strong> n'affaiblit ni TLS, ni le bac à sable du navigateur, ni l'isolation du
          système : il reste strictement dans la même frontière locale, demeure totalement inactif sur les sites non
          autorisés et protège mieux contre la fuite de jetons à l'export que l'export HAR natif.
        </p>
        <p>
          Consultez notre analyse dédiée point par point :
          <a href="/browser-parity"><strong>Parité Navigateur : Pourquoi WebSocket Værktøj est aussi sûr qu'un navigateur normal →</strong></a>
        </p>
      </section>

      <section class="sec-section">
        <h2>8. Risques Résiduels Honnêtes &amp; Procédure (SOP) en Environnement Secret / Air-Gap</h2>
        <p>
          Un audit crédible ne dissimule jamais les risques opérationnels résiduels. Même avec un code durci, les
          responsables sécurité évaluant un déploiement sur des postes privés, financiers, défense ou classifiés doivent
          prendre en compte ces 6 points structurels :
        </p>
        <ul class="sec-checklist">
          <li><strong>1. Permissions d'hôtes larges par défaut :</strong> <code>src/manifest.json</code> déclare <code>http://*/*</code> et <code>https://*/*</code> afin de couvrir tout port de développement local. Bien que le code soit fail-closed (OFF par défaut), les réseaux fermés peuvent compiler une variante interne limitant le manifeste à leurs seuls domaines — ou verrouiller l'accès dans <code>chrome://extensions</code> → <em>Accès aux sites</em>.</li>
          <li><strong>2. Écritures locales déclenchées par l'utilisateur :</strong> Le trafic en direct reste en RAM, mais les <em>Favoris</em> étoilés manuellement sont écrits en clair dans le <code>localStorage</code> local, et les hôtes de <em>Sites autorisés</em> dans <code>chrome.storage.local</code>. N'étoilez jamais de secrets classifiés, et gardez à l'esprit que le masquage par expressions régulières à l'export ne peut pas reconnaître des secrets métier propriétaires (noms, coordonnées, identifiants internes) — relisez toujours les fichiers exportés avant de franchir une frontière de sécurité.</li>
          <li><strong>3. Fichier d'échange OS, mise en veille &amp; crash dumps :</strong> Pendant la surveillance active d'un onglet autorisé, les trames déchiffrées résident en clair en RAM (comme dans la page elle-même et Chrome DevTools). Activez le chiffrement complet du disque (BitLocker/LUKS) et désactivez l'envoi automatique des rapports de plantage.</li>
          <li><strong>4. Empreinte d'extension via <code>web_accessible_resources</code> :</strong> Une page visitée peut théoriquement tester l'existence d'un fichier statique sous <code>chrome-extension://&lt;id&gt;/...</code> pour détecter la présence de l'extension (sans <em>jamais</em> pouvoir lire de données ni déclencher de commandes). Restreindre <code>matches</code> dans le manifeste élimine totalement ce vecteur.</li>
          <li><strong>5. Chaîne d'approvisionnement &amp; mises à jour automatiques :</strong> N'installez jamais une extension avec mises à jour automatiques publiques sur un poste classifié. Auditez un commit Git précis, exécutez <code>npm test</code> et <code>npm audit --omit=dev</code>, compilez hors ligne depuis les sources (<code>pnpm install --frozen-lockfile &amp;&amp; pnpm run build</code>) et figez ce build en interne.</li>
          <li><strong>6. Mutations actives sur les hôtes autorisés :</strong> Simulateur, points d'arrêt, réécriture, blocage et chaos modifient volontairement le trafic sur les onglets autorisés. Retirez immédiatement tout système opérationnel de <em>Sites autorisés</em> et repassez l'extension sur OFF après débogage.</li>
        </ul>
      </section>

      <section class="sec-section">
        <h2>9. Catalogue de Vérification Automatisée (23 Suites · 80 / 80 Réussis)</h2>
        <p>
          Chaque invariant de sécurité documenté sur cette page est vérifié en continu via le lanceur de tests natif de
          Node.js (<code>node --test</code>) :
        </p>
        <div class="sec-arch-grid">
          <div class="sec-arch-card">
            <h3>Sécurité cœur &amp; isolation</h3>
            <p>
              <code>securityHardening.test.js</code>, <code>allowedSites.test.js</code>,
              <code>controlRouting.test.js</code>, <code>navigationLifecycle.test.js</code> et
              <code>manifestMetadata.test.js</code> vérifient la poignée de main MessageChannel, le rejet cross-origin,
              la suppression des hooks globaux, l'isolation par <code>tabId</code>, la purge RAM et la liste blanche
              fail-closed.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>Sûreté des décodeurs &amp; anti-DoS</h3>
            <p>
              <code>protobufDecodeBounds.test.js</code>, <code>decoders.test.js</code>,
              <code>jsonObjectUtils.test.js</code>, <code>filterUtils.test.js</code> et
              <code>messageGrouping.test.js</code> démontrent la résistance aux bombes Gzip, aux en-têtes MessagePack
              2^31, au JSON profondément imbriqué et à l'épuisement CPU Protobuf.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>Garde-fous avancés v2.1–v2.9</h3>
            <p>
              <code>correlationEngine.test.js</code>, <code>jsonDiff.test.js</code>,
              <code>heartbeatAndCloseCodes.test.js</code>, <code>interceptRules.test.js</code>,
              <code>chaosProfiles.test.js</code>, <code>metricsTracker.test.js</code>,
              <code>sessionExportReplay.test.js</code> et <code>schemaInference.test.js</code> valident le masquage,
              le bornage des paramètres, le relâchement auto, l'anti-pollution de prototype et l'échappement TypeScript.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>Cycle de vie, fiabilité &amp; documentation</h3>
            <p>
              <code>closeConnection.test.js</code>, <code>injectedCallbackErrors.test.js</code>,
              <code>popupImports.test.js</code>, <code>websiteI18n.test.js</code> et <code>sitemap.test.js</code>
              vérifient le délai de sécurité 5 s, l'isolation des erreurs de callback, les 4 langues (DA/EN/DE/FR) et
              le sitemap XML.
            </p>
          </div>
        </div>
      </section>

      <section class="sec-section">
        <h2>10. Vérifiez par Vous-Même (Audit Reproductible en Moins de 60 Secondes)</h2>
        <p>
          Ne croyez aucun rapport sur parole : le dépôt complet est open source (MIT) et tout ingénieur ou auditeur peut
          reproduire localement chaque contrôle :
        </p>
        <pre class="sec-code"># 1. Cloner le dépôt et lancer les 80 tests automatisés (sécurité, liste blanche &amp; anti-DoS)
git clone https://github.com/MathiasSchjoedt-Bavngaard/Websocket.git
cd Websocket
npm ci
npm test
# Résultat attendu : 80 tests, 80 pass, 0 fail

# 2. Auditer les dépendances de production contre les CVE connues
npm audit --omit=dev
# Résultat attendu : found 0 vulnerabilities

# 3. Scanner tout src/ pour les sinks DOM dangereux, l'exécution dynamique et les appels réseau externes
grep -rnE "dangerouslySetInnerHTML|innerHTML|outerHTML|document\.write|\beval\(|new Function|fetch\(|XMLHttpRequest|sendBeacon|https?://|wss?://" src/
# Résultat attendu : Uniquement namespaces SVG, i18n locale chrome.runtime.getURL() et métadonnées statiques

# 4. Compiler proprement l'extension hors ligne depuis les sources
npm run build</pre>

        <div class="sec-links-row">
          <a class="sec-link-pill" href="/browser-parity">Lire Parité Navigateur →</a>
          <a class="sec-link-pill" href="/features">Les 21 preuves de sécurité par fonction →</a>
          <a class="sec-link-pill" href="https://github.com/MathiasSchjoedt-Bavngaard/Websocket/commit/afb6d3e"
            target="_blank" rel="noopener noreferrer">Commit de durcissement (afb6d3e) ↗</a>
          <a class="sec-link-pill"
            href="https://github.com/MathiasSchjoedt-Bavngaard/Websocket/blob/main/test/securityHardening.test.js"
            target="_blank" rel="noopener noreferrer">securityHardening.test.js ↗</a>
          <a class="sec-link-pill"
            href="https://github.com/MathiasSchjoedt-Bavngaard/Websocket/blob/main/src/manifest.json" target="_blank"
            rel="noopener noreferrer">manifest.json ↗</a>
        </div>
      </section>`;
