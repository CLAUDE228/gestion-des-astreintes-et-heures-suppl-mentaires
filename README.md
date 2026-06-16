# Astreintes & Heures Sup' — Portail Interne Entreprise

Ce projet est un portail moderne et sécurisé permettant aux collaborateurs et responsables RH de suivre, planifier et valider les **astreintes de garde** ainsi que les **heures supplémentaires**. Il offre une expérience interactive immersive en 3D (via défilement fluide et radar d'activité) et un diaporama d'arrière-plan personnalisable par téléversement d'image.

---

## 🛠️ Langages, Frameworks & Technologies Utilisés

### 1. Langages de Programmation
*   **TypeScript (TSX / TS)** : Utilisé à 100% sur l'ensemble du projet (Frontend & Backend). Il garantit une sécurité de typage rigoureuse, améliore l'auto-complétion en cours de développement et évite les erreurs d'exécution.
*   **HTML5 & CSS3** : Structuration de base de la structure web et utilisation intensive de classes utilitaires modernes.

### 2. Frameworks & Bibliothèques Frontend
*   **React 18** : Framework UI composable pour la gestion d'états réactifs rapides et le rendu réactif.
*   **Vite** : Outil de build ultra-rapide utilisé pour servir l'application côté client en développement et compiler en production.
*   **Tailwind CSS** : Cadre CSS utilitaire pour la conception visuelle réactive du thème sombre, des cartes en verre givré (*Glassmorphism*) et des styles.
*   **Motion (Framer Motion)** : Bibliothèque d'animation fluide utilisée pour les transitions 3D à défilement guidé (*scroll progress*), les visualisations radar et les animations régulières du portail.
*   **Lucide React** : Collection d'icônes vectorielles esthétiques et cohérentes.

### 3. Technologies & Frameworks Backend
*   **Node.js** : Environnement d'exécution JavaScript serveur.
*   **Express** : Framework backend minimaliste et performant pour gérer l'API REST du portail.
*   **TSX (TypeScript Execute)** : Pour démarrer et exécuter nativement le serveur TypeScript en mode de développement.
*   **Esbuild** : Utilisé pour compiler le serveur TypeScript backend en un fichier unique et autonome CommonJS (`dist/server.cjs`) pour la production.

### 4. Base de Données
*   **JSON Local (Database autonome)** : Persistance durable via le fichier structuré `db.json` stocké sur disque, géré par le serveur Express avec des mécanismes sécurisés de relecture et d'écriture asynchrones.

---

## 🗂️ Séparation du Projet : Frontend vs. Backend

Le projet a été scrupuleusement organisé et structuré pour séparer la logique d'API serveur (Backend) de l'interface graphique utilisateur (Frontend) :

```text
├── [📂 BACKEND / API & Base de données]
│   ├── server.ts             # Serveur Express (Points d'accès d'API, chargement/sauvegarde db.json)
│   ├── db.json               # Fichier de base de données local (sauvegarde des astreintes, heures sup, etc.)
│   └── .env.example          # Exemple de configurations des variables d'environnement
│
├── [📂 FRONTEND / Interface utilisateur & Logique applicative]
│   ├── index.html            # Fichier d'entrée HTML
│   ├── src/
│   │   ├── main.tsx          # Point d'entrée de montage React
│   │   ├── App.tsx           # Composant racine principal (Gestion des onglets, états d'administration RH et synchronisation)
│   │   ├── types.ts          # Définitions de types partagées (Astreinte, Overtime, SlideshowImage)
│   │   ├── index.css         # Styles globaux (Import Tailwind et styles de la police d'écriture)
│   │   ├── components/       # Dossier contenant tous les modules d'affichage
│   │   │   ├── 3DScrollLanding.tsx     # Superbe Landing page 3D avec scroll fluide et radar d'état
│   │   │   ├── AstreinteManager.tsx    # Planification, activation et clotûre d'astreintes
│   │   │   ├── OvertimeTracker.tsx     # Formulaire d'heures sup, graphiques de répartition et validation RH
│   │   │   ├── SlideshowBackground.tsx # Carrousel d'arrière-plan avec téléversement et suppression d'images personnalisées
│   │   │   └── ui/
│   │   │       └── radar-effect.tsx    # Composants du radar d'ondes interactifs
│
└── [📂 CONFIGURATION & BUILD DE CONTAINERISATION]
    ├── package.json          # Déclaration des dépendances et scripts d'exécution (Vite + Node Server)
    ├── tsconfig.json         # Configuration TypeScript
    └── vite.config.ts        # Configuration du bundler Vite
```

---

## 🐳 Conteneurisation & Déploiement

### Oui ! Le projet est entièrement conteneurisé.

L'application s'exécute de manière optimale dans un **conteneur Cloud Run (Dockerisé)**. 

#### Spécificités de la configuration réseau et serveur requises par le conteneur :
1. **Écoute Réseau (Hôte & Port)** : Le serveur Express est programmé pour écouter sur l'adresse IP `0.0.0.0` et le port strict `3000` (`app.listen(PORT, "0.0.0.0")`). Cela permet aux passerelles de routage internes (nginx / reverse proxy) de rediriger avec succès les requêtes externes entrantes vers le conteneur.
2. **Build de Production** :
   Lors du build de production (`npm run build`), le système de conteneurisation effectue les étapes suivantes :
   *   Compilation de l'application réactive dans `/dist` via Vite.
   *   Compilation et regroupement autonome du fichier backend `server.ts` vers un fichier unique et auto-contenu `dist/server.cjs` à l'aide de l'outil `esbuild`.
   *   Exécution finale en production via `node dist/server.cjs` assurant un démarrage à froid instantané et limitant les coûts.
3. **Persistance en Container** : Les données enregistrées en base (astreintes programmées, validation RH, téléchargement réels d'images par les utilisateurs) sont lues et écrites sur la couche de données durable `db.json`, permettant d'offrir un service stable.

---

## 🚀 Lancement du projet en local

1. Installez les dépendances :
   ```bash
   npm install
   ```
2. Démarrez l'environnement de développement (comprenant le serveur Express et le middleware Vite) :
   ```bash
   npm run dev
   ```
3. Ouvrez votre navigateur sur `http://localhost:3000`.
