# ⚙️ Extranet Parc — Suivi Interventions & Machines

Application collaborative en temps réel pour gérer vos interventions terrain et le parc machines.

---

## 🚀 Mise en ligne en 3 étapes (15 min)

### ÉTAPE 1 — Créer la base de données Firebase (gratuit)

1. Va sur **https://console.firebase.google.com**
2. Connecte-toi avec un compte Google
3. Clique **"Ajouter un projet"** → nomme-le `extranet-parc` → Suivant → Créer
4. Dans le menu gauche, clique **"Realtime Database"**
5. Clique **"Créer une base de données"**
6. Choisis **Europe (europe-west1)** → Suivant
7. Choisis **"Démarrer en mode test"** → Activer
8. Va dans ⚙️ **Paramètres du projet** (roue dentée en haut à gauche)
9. En bas, clique **"Ajouter une application"** → icône **Web** `</>`
10. Nomme-la `extranet` → Enregistrer
11. Tu verras un bloc `firebaseConfig` avec tes clés → **garde cette page ouverte**

### ÉTAPE 2 — Mettre le code sur GitHub

1. Va sur **https://github.com** (crée un compte si besoin)
2. Clique **"New repository"** (bouton vert +)
3. Nomme-le `extranet-parc` → **Private** → Create
4. Upload tous les fichiers de ce dossier dans le repo
   - Tu peux le faire via le bouton **"Upload files"** sur GitHub
   - Ou avec Git en ligne de commande :
     ```bash
     git init
     git add .
     git commit -m "initial"
     git remote add origin https://github.com/TON_USER/extranet-parc.git
     git push -u origin main
     ```

### ÉTAPE 3 — Déployer sur Vercel (gratuit)

1. Va sur **https://vercel.com** → Sign up avec GitHub
2. Clique **"Add New Project"**
3. Importe ton repo `extranet-parc`
4. **IMPORTANT** — Avant de déployer, clique **"Environment Variables"**
5. Ajoute chaque variable depuis ton Firebase (étape 1, point 11) :

   | Nom de la variable         | Valeur (depuis Firebase)                          |
   |---------------------------|---------------------------------------------------|
   | `VITE_FB_API_KEY`         | `AIzaSy...`                                       |
   | `VITE_FB_AUTH_DOMAIN`     | `extranet-parc.firebaseapp.com`                   |
   | `VITE_FB_DATABASE_URL`    | `https://extranet-parc-default-rtdb.europe-west1.firebasedatabase.app` |
   | `VITE_FB_PROJECT_ID`      | `extranet-parc`                                   |
   | `VITE_FB_STORAGE_BUCKET`  | `extranet-parc.firebasestorage.app`               |
   | `VITE_FB_MESSAGING_ID`    | `000000000000`                                    |
   | `VITE_FB_APP_ID`          | `1:000:web:xxx`                                   |

6. Clique **"Deploy"**
7. En 1 minute, tu as ton URL : **`https://extranet-parc.vercel.app`** 🎉

---

## 📱 Partager avec l'équipe

Envoie simplement le lien Vercel à Kenny, Jossko, Fardeen, Clara, Lisa...
Chaque modification est synchronisée en temps réel pour tout le monde.

**Astuce mobile** : sur le téléphone, ouvre le lien dans Chrome/Safari → menu → **"Ajouter à l'écran d'accueil"** → ça crée une icône comme une vraie app !

---

## 🔒 Sécuriser Firebase (après les tests)

Une fois que tout marche, va dans Firebase → Realtime Database → Règles, et remplace par :

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

Pour plus de sécurité (avec authentification), tu peux me demander d'ajouter un login.

---

## 🛠 Développement local

```bash
# Copie le fichier d'environnement
cp .env.example .env

# Remplis les valeurs Firebase dans .env

# Installe les dépendances
npm install

# Lance le serveur de dev
npm run dev

# → Ouvre http://localhost:3000
```

---

## 📁 Structure du projet

```
extranet-parc/
├── index.html          ← Page d'entrée
├── package.json        ← Dépendances
├── vite.config.js      ← Config build
├── .env.example        ← Template variables Firebase
└── src/
    ├── main.jsx        ← Point d'entrée React
    ├── App.jsx         ← Application principale (Kanban + Machines)
    ├── firebase.js     ← Connexion Firebase
    └── data.js         ← Données par défaut
```
