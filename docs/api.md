# API REST

L'API échange du JSON. Son adresse de base est `http://localhost:8080/api` en développement et `http://localhost:3000/api` avec Docker.

## Authentification

Les routes protégées attendent le jeton obtenu à la connexion, dans l'en-tête `Authorization` :

```http
Authorization: Bearer <jeton>
```

Le jeton est valable 24 heures. Dans les tableaux, « Connecté » signifie que tous les rôles sont acceptés, et « Staff » désigne les employés et les administrateurs.

## Comptes

| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | crée un compte client et envoie l'email d'activation |
| POST | `/auth/login` | Public | renvoie le jeton et les informations du compte |
| GET | `/auth/verify?token=` | Public | active le compte |
| GET | `/users/me` | Connecté | informations du compte connecté |

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"julie.martin@mail.fr","mdp":"password"}'
```

```json
{
  "token": "<jeton>",
  "type": "Bearer",
  "id": 2,
  "email": "julie.martin@mail.fr",
  "nom": "Julie Martin",
  "role": "client"
}
```

Pour l'inscription, le corps contient `nom`, `email` et `mdp`.

## Catégories

| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/categories` | Public | liste des catégories |
| GET | `/categories/{id}` | Public | une catégorie |
| POST | `/categories` | Admin | crée une catégorie |
| PUT | `/categories/{id}` | Admin | renomme une catégorie |
| DELETE | `/categories/{id}` | Admin | supprime une catégorie |

## Produits

| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/produits` | Public | tous les produits, ou ceux d'une catégorie avec `?categorieId=` |
| GET | `/produits/{id}` | Public | un produit avec sa recette, ses options et ses emplacements |
| POST | `/produits` | Admin | crée un produit ou un menu |
| PUT | `/produits/{id}` | Admin | modifie un produit et sa recette |
| PATCH | `/produits/{id}/disponibilite` | Admin | inverse la mise en vente |
| DELETE | `/produits/{id}` | Admin | supprime un produit |

`estFormule` se choisit à la création et ne change plus ensuite. Un produit proposé dans un menu ne peut pas être supprimé.

## Options

| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/options/produit/{produitId}` | Public | groupes d'options d'un produit |
| POST | `/options/produit/{produitId}` | Admin | crée un groupe d'options |
| PUT | `/options/groupes/{groupeId}` | Admin | modifie un groupe |
| DELETE | `/options/groupes/{groupeId}` | Admin | supprime un groupe |
| POST | `/options/groupes/{groupeId}/items` | Admin | ajoute une option au groupe |
| PUT | `/options/items/{itemId}` | Admin | modifie une option |
| DELETE | `/options/items/{itemId}` | Admin | supprime une option |

## Formules

| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/admin/formules/{idFormule}/groupes` | Admin | emplacements d'un menu |
| POST | `/admin/formules/{idFormule}/groupes` | Admin | crée un emplacement |
| PUT | `/admin/formules/groupes/{idGroupe}` | Admin | modifie un emplacement |
| DELETE | `/admin/formules/groupes/{idGroupe}` | Admin | supprime un emplacement |
| POST | `/admin/formules/groupes/{idGroupe}/produits` | Admin | ajoute un produit à un emplacement |
| PUT | `/admin/formules/produits/{idLien}` | Admin | modifie le supplément d'un produit |
| DELETE | `/admin/formules/produits/{idLien}` | Admin | retire un produit d'un emplacement |

## Panier

| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/panier` | Connecté | panier du compte |
| POST | `/panier/items` | Connecté | ajoute un produit |
| PUT | `/panier/items/{itemId}` | Connecté | change la quantité |
| DELETE | `/panier/items/{itemId}` | Connecté | retire une ligne |
| DELETE | `/panier` | Connecté | vide le panier |

Un produit avec options :

```json
{
  "produitId": 1,
  "quantite": 2,
  "optionIds": [2, 7, 10]
}
```

Un menu, avec un choix par emplacement :

```json
{
  "produitId": 16,
  "quantite": 1,
  "choixFormule": [
    { "idGroupe": 1, "idProduit": 4, "optionIds": [] },
    { "idGroupe": 2, "idProduit": 10 },
    { "idGroupe": 3, "idProduit": 12 }
  ]
}
```

La réponse contient le panier complet et son total. Si une ligne identique existe déjà, sa quantité augmente.

## Commandes

| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/commandes` | Connecté | transforme le panier en commande |
| GET | `/commandes/mes-commandes` | Connecté | commandes du compte, de la plus récente à la plus ancienne |
| GET | `/commandes/{commandeId}` | Connecté | détail d'une commande, réservé à son propriétaire |
| GET | `/commandes/admin/toutes` | Staff | toutes les commandes |
| PATCH | `/commandes/admin/{commandeId}/status` | Staff | change le statut |

Commande en livraison :

```json
{
  "typeRetrait": "livraison",
  "cpRue": "12 rue des Lilas",
  "cpVille": "Lyon",
  "cpCodePostal": "69000"
}
```

Pour un retrait au comptoir, `{"typeRetrait": "click_and_collect"}` suffit. Extrait de la réponse :

```json
{
  "id": 7,
  "nomClient": "Julie Martin",
  "typeRetrait": "livraison",
  "status": "en_attente",
  "total": 17.00,
  "items": [
    {
      "nomProduit": "Tacos Simple",
      "quantite": 2,
      "prix": 8.50,
      "sousTotal": 17.00,
      "options": [{ "nomOption": "Extra Cheddar", "surcoutHistorise": 1.00 }]
    }
  ]
}
```

Le changement de statut attend `{"status": "en_preparation"}`. Les passages autorisés sont décrits dans le [cycle de vie d'une commande](architecture.md#cycle-de-vie-dune-commande).

## Employés

| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/admin/employes` | Admin | liste de l'équipe |
| GET | `/admin/employes/{id}` | Admin | un employé |
| POST | `/admin/employes` | Admin | crée un employé et son compte |
| PUT | `/admin/employes/{id}` | Admin | modifie nom, poste, taux horaire et droits |
| DELETE | `/admin/employes/{id}` | Admin | retire un employé de l'équipe |
| POST | `/admin/employes/heures` | Admin | enregistre des heures travaillées |
| GET | `/admin/employes/{id}/heures` | Admin | toutes les heures d'un employé |
| GET | `/admin/employes/{id}/heures/periode?debut=&fin=` | Admin | heures sur une période |
| DELETE | `/admin/employes/heures/{idHeure}` | Admin | supprime une saisie |
| GET | `/admin/employes/{id}/salaire?annee=&mois=` | Admin | total des heures et salaire du mois |

## Approvisionnement

| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/admin/approvisionnement/fournisseurs` | Admin | liste des fournisseurs |
| POST | `/admin/approvisionnement/fournisseurs` | Admin | crée un fournisseur |
| DELETE | `/admin/approvisionnement/fournisseurs/{id}` | Admin | supprime un fournisseur, son catalogue et ses commandes |
| GET | `/admin/approvisionnement/fournisseurs/{idFournisseur}/catalogue` | Admin | catalogue d'un fournisseur |
| POST | `/admin/approvisionnement/fournisseurs/{idFournisseur}/catalogue/upload` | Admin | remplace le catalogue par un fichier CSV (champ `file`, en `multipart/form-data`) |
| GET | `/admin/approvisionnement/commandes` | Admin | commandes passées aux fournisseurs |
| POST | `/admin/approvisionnement/commandes` | Admin | passe une commande |
| PATCH | `/admin/approvisionnement/commandes/{id}/statut` | Admin | change le statut |
| GET | `/admin/approvisionnement/matieres-premieres` | Admin | niveaux de stock |
| POST | `/admin/approvisionnement/matieres-premieres` | Admin | ajoute un ingrédient |
| PUT | `/admin/approvisionnement/matieres-premieres/{id}` | Admin | modifie la quantité ou l'unité |
| DELETE | `/admin/approvisionnement/matieres-premieres/{id}` | Admin | supprime un ingrédient inutilisé |

Une commande `en_attente` peut devenir `expediee`, puis `recue`. Elle peut être annulée avant la réception. Les prix viennent du catalogue enregistré, sans tenir compte d'un prix envoyé par le client. Le [format du CSV](guide-utilisation.md#importer-un-catalogue-en-csv) est décrit dans le guide d'utilisation.

## Statistiques

| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/admin/statistiques/globales` | Admin | bilan depuis le début |
| GET | `/admin/statistiques/periode?debut=&fin=` | Admin | bilan sur une période |
| GET | `/admin/statistiques/ventes-produits` | Admin | produits les plus vendus |
| GET | `/admin/statistiques/commandes-par-jour` | Admin | nombre de commandes par jour de la semaine |

Les dates s'écrivent `AAAA-MM-JJ` et la date de fin est incluse. `debut` et `fin` sont facultatifs pour les deux dernières routes, mais vont toujours ensemble.

## Erreurs

```json
{
  "timestamp": "2026-12-27T11:32:36.710921828",
  "status": 400,
  "error": "Bad Request",
  "message": "Veuillez choisir au moins 1 option(s) pour : Sauces"
}
```

| Code | Cas |
|---|---|
| 400 | données invalides ou règle métier non respectée (stock insuffisant, statut interdit, identifiants incorrects, suppression d'un élément encore utilisé) |
| 403 | jeton absent, invalide ou expiré, ou rôle insuffisant |
| 404 | élément ou route introuvable |
| 405 | méthode HTTP non prise en charge par la route |
| 409 | contrainte de la base non respectée, par exemple un doublon |
| 500 | erreur interne |

Une erreur de validation ajoute un tableau `messages` avec un message par champ. Un refus décidé par le filtre de sécurité (403) a un corps vide.
