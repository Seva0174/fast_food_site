# Base de données

La base PostgreSQL compte 23 tables, définies dans [`sql/create.sql`](../sql/create.sql). Dans les schémas, un `?` signale une colonne facultative. Les tables grises en pointillés appartiennent à un autre schéma.

## Comptes, paniers et commandes

![Tables des comptes, des paniers et des commandes](diagrammes/base-de-donnees-commandes.svg)

| Table | Contenu |
|---|---|
| `users` | comptes, avec leur rôle : `client`, `employe` ou `admin` |
| `email_verification_tokens` | jetons d'activation des comptes |
| `adresse` | adresse d'un compte |
| `panier` | panier d'un compte, un seul par utilisateur |
| `panier_items` | lignes du panier |
| `panier_item_options` | options choisies pour une ligne du panier |
| `commandes` | commandes, avec mode de retrait, statut, adresse et total |
| `commandes_menu` | lignes d'une commande |
| `commande_item_options` | options d'une ligne de commande |

Un menu occupe plusieurs lignes : une ligne principale, et une ligne par produit choisi qui la désigne avec `id_item_parent`.

`commandes_menu` et `commande_item_options` gardent une copie des prix et du nom des options. Une modification de la carte ne change pas les anciennes commandes.

La table `adresse` existe, mais aucune route de l'API ne l'utilise pour l'instant. L'adresse par défaut du client est enregistrée dans son navigateur.

## Carte, options et formules

![Tables de la carte, des options et des formules](diagrammes/base-de-donnees-carte.svg)

| Table | Contenu |
|---|---|
| `categorie` | catégories de la carte |
| `produit_menu` | produits et menus (`est_formule` les distingue) |
| `recette` | quantité de chaque ingrédient pour un produit |
| `option_groupe` | groupes d'options d'un produit, par exemple Sauces |
| `option_item` | options d'un groupe, avec leur supplément |
| `formule_groupe` | emplacements d'un menu, par exemple Ta boisson |
| `formule_groupe_produit` | produits proposés dans un emplacement |

`min_selection` et `max_selection` fixent le nombre de choix permis dans un groupe ou un emplacement. Une option peut n'avoir aucun ingrédient associé, comme « Sans oignon » : elle ne déduit alors rien du stock.

## Stock, fournisseurs et personnel

![Tables du stock, des fournisseurs et du personnel](diagrammes/base-de-donnees-stock-personnel.svg)

| Table | Contenu |
|---|---|
| `stock_matiere_premiere` | ingrédients, quantités et unités |
| `fournisseur` | fournisseurs |
| `catalogue_fournisseur` | ingrédients vendus par un fournisseur, avec leur prix |
| `commandes_fournisseurs` | commandes passées aux fournisseurs |
| `commandes_fournisseurs_details` | lignes de ces commandes |
| `employe` | poste et taux horaire d'un membre de l'équipe |
| `employe_heure` | heures travaillées par jour |

`users.role` donne les droits sur le site. `employe.role` indique le poste : `CUISINIER`, `CAISSIER` ou `MANAGER`.

## Contraintes vérifiées par la base

| Table | Règle |
|---|---|
| `users` | email unique, rôle parmi les trois valeurs prévues |
| `commandes` | statut et mode de retrait parmi les valeurs prévues, adresse complète pour une livraison |
| `commandes_fournisseurs` | statut parmi `en_attente`, `expediee`, `recue`, `annulee` |
| `panier_items`, `commandes_menu` | quantité supérieure à zéro |
| `panier_items` | une ligne est rattachée à un panier ou à une ligne parente, jamais aux deux |
| `option_groupe`, `formule_groupe` | minimum positif ou nul, maximum au moins égal au minimum |
| `formule_groupe_produit` | un produit apparaît une seule fois par emplacement |

Un produit déjà commandé, une catégorie qui contient des produits ou un ingrédient utilisé dans une recette ne peuvent pas être supprimés.

## Scripts SQL

| Script | Effet |
|---|---|
| `create.sql` | supprime puis recrée toutes les tables et leurs index |
| `insert.sql` | ajoute les données de démonstration |
| `delete.sql` | vide les tables et remet les identifiants à 1 |
| `migration_option_sans_matiere.sql` | rend l'ingrédient d'une option facultatif, sur une base créée avant ce changement |

Hibernate ne modifie jamais le schéma. Toute nouvelle colonne doit être ajoutée dans `create.sql` et dans l'entité Java correspondante.
