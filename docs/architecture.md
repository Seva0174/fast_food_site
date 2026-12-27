# Architecture

## Conteneurs

![Les quatre conteneurs et leurs échanges](diagrammes/conteneurs.svg)

Nginx sert les fichiers du build React et transmet les appels `/api/` au backend. Le navigateur ne voit donc qu'une seule origine, ce qui évite de configurer CORS en Docker. Le backend attend que PostgreSQL réponde avant de démarrer.

En développement sans Docker, le site (port 5173) appelle directement l'API (port 8080). `CorsConfig.java` autorise cette origine.

## Backend

Le code est dans `fast_food_backend/src/main/java/com/fast_food/`.

| Package | Rôle |
|---|---|
| `controller` | routes REST, un contrôleur par domaine |
| `service` | règles métier et transactions |
| `repositorie` | accès à la base avec Spring Data JPA |
| `entite` | entités JPA, liées aux tables |
| `dto` | objets reçus et renvoyés par l'API |
| `mapper` | conversion entre entités et DTO |
| `config` | sécurité, filtre JWT, CORS |
| `exception` | erreurs métier et réponses JSON associées |

Une requête passe par le filtre JWT, le contrôleur, le service, puis le repository. Les emails partent dans un traitement asynchrone (`@Async`) pour que le client n'attende pas leur envoi.

## Frontend

Le code est dans `fast_food_frontend/src/`.

| Dossier | Rôle |
|---|---|
| `pages` | une page par route |
| `components` | affichage, regroupé par domaine |
| `hooks` | chargement des données et actions |
| `lib` | règles et calculs sans React |
| `api` | appels HTTP, avec une instance axios commune |
| `context` | utilisateur connecté et panier |

| Route | Accès | Page |
|---|---|---|
| `/` | public | carte et panier |
| `/login`, `/register` | public | connexion et inscription |
| `/verification` | public | activation du compte |
| `/mentions-legales` | public | mentions légales |
| `/commander` | connecté | validation de la commande |
| `/user` | connecté | compte client |
| `/commandes` | employé, admin | gestion des commandes |
| `/admin` | admin | administration |

`ProtectedRoute` renvoie les visiteurs non connectés vers `/login`, puis les ramène à la page demandée. Ces contrôles servent à la navigation : les droits sont vérifiés par l'API à chaque appel.

Le panier d'un visiteur est gardé dans le `localStorage` du navigateur. À la connexion, il est transféré dans le panier du compte, enregistré en base.

## Authentification

![Connexion, puis appel d'une route protégée](diagrammes/authentification.svg)

L'API ne garde pas de session. À chaque requête, elle relit le compte en base à partir de l'email contenu dans le jeton. Un changement de rôle s'applique donc immédiatement, sans attendre l'expiration du jeton.

Quand l'API répond 401 ou 403 à un utilisateur connecté, le site efface la session et repasse en mode visiteur.

À l'inscription, le compte est créé inactif et un lien valable 24 heures est envoyé par email. La connexion est refusée tant que ce lien n'a pas été ouvert.

## Cycle de vie d'une commande

![Statuts d'une commande et passages autorisés](diagrammes/cycle-commande.svg)

Le statut avance d'une étape à la fois. Un retour d'une étape reste possible pour corriger une erreur, y compris depuis `livree` ou `retiree`. Une commande annulée ne change plus de statut.

À la validation du panier, le backend effectue ces opérations dans une seule transaction :

1. contrôle du mode de retrait et de l'adresse
2. contrôle de la disponibilité des produits et de la composition des menus
3. déduction du stock pour les recettes et les options choisies
4. enregistrement de la commande avec les prix du moment
5. vidage du panier

S'il manque un ingrédient, rien n'est enregistré. L'email de confirmation est envoyé à la fin. Un second email part quand la commande passe de `en_preparation` à `prete` : il annonce le retrait au comptoir ou le départ en livraison.

L'annulation remet en stock les ingrédients des recettes et des options.

## Modifier les diagrammes

Les fichiers `.drawio` de [`diagrammes/`](diagrammes) s'ouvrent avec [draw.io](https://www.drawio.com). Après une modification, réexporter le SVG en thème clair :

```bash
cd docs/diagrammes
drawio -x -f svg --theme light -b 20 -o conteneurs.svg conteneurs.drawio
```

`base-de-donnees.drawio` contient trois pages, à exporter une par une avec l'option `-p`.
