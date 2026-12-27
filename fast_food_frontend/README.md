# Taco Burger : frontend

Application React du site Taco Burger. Elle consomme l'API Spring du dossier [`fast_food_backend`](../fast_food_backend).

## Commandes

Il faut Node.js 22, la version utilisée par l'image Docker.

```bash
npm install
npm run dev
```

Le site s'ouvre sur <http://localhost:5173>. L'API doit tourner sur le port 8080 : le [guide d'installation](../docs/installation.md#sans-docker) explique comment la lancer.

| Commande | Effet |
|---|---|
| `npm run dev` | serveur de développement |
| `npm run build` | build de production dans `dist/` |
| `npm run preview` | sert le build en local |
| `npm run lint` | analyse ESLint |

La variable `VITE_API_URL` change l'adresse de l'API. Elle est lue au moment du build et vaut `http://localhost:8080/api` par défaut.

## Structure de `src/`

| Dossier | Contenu |
|---|---|
| `api/` | appels HTTP, un module par domaine |
| `components/` | composants regroupés par domaine (`admin`, `commande`, `panier`, `modales`...) |
| `context/` | utilisateur connecté et panier |
| `hooks/` | logique React réutilisable |
| `lib/` | fonctions sans React : statuts, prix, rôles, périodes |
| `pages/` | une page par route |

Les routes sont déclarées dans `App.jsx`. L'[architecture](../docs/architecture.md) décrit les rôles, la session et le lien avec l'API.
