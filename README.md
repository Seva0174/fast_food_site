# Taco Burger

Site de commande en ligne pour un fast food fictif, réalisé dans le cadre d'un projet de formation. Les clients composent leur repas et le commandent en click & collect ou en livraison. L'équipe du restaurant suit les commandes, et l'administrateur gère la carte, les stocks, les fournisseurs et le personnel.

![Page d'accueil de Taco Burger](docs/images/accueil.png)

## Fonctionnalités

Côté client :

- carte par catégories, avec les produits épuisés ou indisponibles signalés
- personnalisation des produits (viande, sauces, suppléments) et menus à composer
- panier utilisable sans compte, conservé après la connexion
- inscription avec activation du compte par email
- commande en click & collect ou en livraison, sans paiement en ligne
- suivi des commandes en cours et historique

Côté restaurant :

- file des commandes actualisée toutes les 30 secondes, avec changement de statut (employés et administrateurs)
- gestion de la carte : produits, recettes, options et menus
- stocks déduits à chaque commande et recrédités en cas d'annulation
- commandes aux fournisseurs et import de leur catalogue en CSV
- équipe : comptes, heures travaillées et calcul du salaire mensuel
- statistiques de vente, de dépenses et de masse salariale, au total ou par période

| Personnalisation d'un produit | Gestion des commandes |
|---|---|
| ![Choix des options d'un tacos](docs/images/personnalisation.png) | ![File des commandes côté employé](docs/images/gestion-commandes.png) |

| Statistiques | Panier sur mobile |
|---|---|
| ![Statistiques de vente](docs/images/admin-statistiques.png) | <img src="docs/images/mobile-panier.png" alt="Panier ouvert sur mobile" width="260"> |

## Lancer le projet

Il faut Docker avec Docker Compose.

```bash
git clone https://github.com/Seva0174/fast_food_site.git
cd fast_food_site
docker compose up --build
```

Le site est ensuite sur <http://localhost:3000>. Les emails envoyés par l'application arrivent dans Mailhog, sur <http://localhost:8025>. La base est créée et remplie avec des données de démonstration au premier lancement.

Pour travailler sur le code sans Docker, suivre le [guide d'installation](docs/installation.md#sans-docker).

## Comptes de démonstration

Ces comptes sont créés par `sql/insert.sql`. Ils sont vérifiés et utilisent tous le mot de passe `password`.

| Rôle | Email | Ce qu'on peut tester |
|---|---|---|
| Client | `julie.martin@mail.fr` | Commande, compte client (adresse, commandes en cours et passées) |
| Employé | `karim.said@tacoburger.fr` | Gestion des commandes (`/commandes`) |
| Admin | `admin@tacoburger.fr` | Tout l'espace admin (`/admin`) et la gestion des commandes |

Ces identifiants ne servent qu'à la démonstration locale : ne pas les réutiliser sur un déploiement public.

## Technologies

| Partie | Outils |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS 4, shadcn/ui, axios, Recharts |
| Backend | Java 17, Spring Boot 3.2 (Web, Security, Data JPA, Mail), JWT |
| Base de données | PostgreSQL 16 |
| Emails en local | Mailhog |
| Déploiement | Docker Compose, Nginx |

## Documentation

- [Installation](docs/installation.md) : avec ou sans Docker, configuration, problèmes courants
- [Architecture](docs/architecture.md) : conteneurs, organisation du code, authentification, cycle de vie d'une commande
- [API REST](docs/api.md) : routes, droits d'accès et exemples
- [Base de données](docs/base-de-donnees.md) : schéma, contraintes et scripts SQL
- [Guide d'utilisation](docs/guide-utilisation.md) : parcours client, employé et administrateur

## Organisation du dépôt

```text
fast_food_backend/    API Spring Boot
fast_food_frontend/   application React
sql/                  création et remplissage de la base
catalogue/            exemple de catalogue fournisseur en CSV
docs/                 documentation, diagrammes draw.io et captures
docker-compose.yml    lancement de l'ensemble
```
