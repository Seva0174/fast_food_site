# Guide d'utilisation

Les [comptes de démonstration](../README.md#comptes-de-démonstration) permettent de suivre les trois parcours.

## Client

### Composer son panier

![Carte et panier](images/carte-panier.png)

La carte est visible sans compte. « Ajouter » place directement un produit simple dans le panier. Pour un produit à options ou un menu, une fenêtre s'ouvre avec les choix obligatoires et les suppléments.

![Personnalisation d'un tacos](images/personnalisation.png)

Le crayon d'une ligne du panier rouvre cette fenêtre pour modifier les choix. Sur mobile, le panier s'ouvre avec le bouton en bas de l'écran.

| Accueil sur mobile | Panier sur mobile |
|---|---|
| <img src="images/mobile-accueil.png" alt="Accueil sur mobile" width="280"> | <img src="images/mobile-panier.png" alt="Panier sur mobile" width="280"> |

### Créer un compte

L'inscription envoie un email d'activation. En local, il se lit dans Mailhog, sur <http://localhost:8025>. Le compte est utilisable après un clic sur le lien.

### Commander

![Validation de la commande](images/validation-commande.png)

« Passer la commande » demande de se connecter si besoin. Le client choisit ensuite le click & collect ou la livraison, avec une adresse dans le second cas. Aucun paiement n'est demandé sur le site. Un email récapitule la commande, un autre prévient quand elle est prête ou en route.

### Suivre ses commandes

![Compte client](images/compte-client.png)

La page « Mon compte » affiche l'avancement des commandes en cours et l'historique. L'adresse enregistrée ici est proposée à la commande suivante. Elle reste sur l'appareil utilisé.

## Employé

![Gestion des commandes](images/gestion-commandes.png)

La page `/commandes` présente les commandes en cours, de la plus ancienne à la plus récente. Le bouton orange indique celle à traiter en premier. Une date rouge signale une commande encore en cuisine après 20 minutes.

Le bouton principal fait passer la commande au statut suivant. Le menu à trois points contient les autres actions, et l'œil affiche le détail avec les options choisies. Les filtres portent sur le statut, le mode de retrait, le numéro ou le nom du client.

La liste se met à jour toutes les 30 secondes.

## Administrateur

L'administrateur a accès à la gestion des commandes et à la page `/admin`, pensée pour un écran d'ordinateur. Un triangle rouge sur un onglet indique le nombre de points à traiter.

### Statistiques

![Statistiques](images/admin-statistiques.png)

Le résultat est égal au chiffre d'affaires moins les achats aux fournisseurs et les salaires. Les commandes annulées ne comptent pas. Côté achats, seules les commandes expédiées ou reçues sont prises en compte.

### Carte

![Gestion de la carte](images/admin-carte.png)

Chaque produit a un prix, une recette et des options. L'interrupteur « En vente » le rend disponible ou non sur le site. Un menu se construit avec des emplacements (burger, accompagnement, boisson), qui proposent chacun plusieurs produits avec un supplément éventuel. « Non commandable » signale un menu incomplet.

### Stock et fournisseurs

![Niveaux de stock](images/admin-stock.png)

Un ingrédient passe en alerte sous un seuil qui dépend de son unité, rappelé au-dessus du tableau. Un ingrédient utilisé dans une recette ou une commande d'achat ne peut pas être supprimé.

![Commande à un fournisseur](images/admin-reapprovisionnement.png)

L'onglet « Réapprovisionnement » sert à remplir un bon de commande depuis le catalogue d'un fournisseur. La commande passe ensuite de « En attente » à « Expédiée », puis « Reçue ». Le stock est crédité à la réception.

### Importer un catalogue en CSV

Le fichier contient un ingrédient par ligne, avec son nom et son prix unitaire :

```csv
nom_matiere;prix_unitaire
Pain Burger Brioché;0.45
Steak Haché 150g;1,20
```

- La ligne d'en-tête est facultative.
- Le séparateur est `;`. La virgule est aussi acceptée.
- Le prix s'écrit avec un point ou une virgule et doit être supérieur à zéro.
- Un ingrédient inconnu est ajouté au stock avec une quantité nulle.

L'import remplace tout le catalogue du fournisseur. Si une ligne est invalide, l'ancien catalogue est conservé et le message d'erreur indique le numéro de la ligne. Un exemple se trouve dans [`catalogue/catalogue_test.csv`](../catalogue/catalogue_test.csv).

### Équipe

![Gestion de l'équipe](images/admin-personnel.png)

L'email d'un nouvel employé doit se terminer par `@tacoburger.fr`. Son compte est actif dès sa création, avec un accès employé ou administrateur. « Heures et paie » sert à saisir les heures travaillées et calcule le salaire du mois.

Un employé retiré de l'équipe perd son compte. S'il a déjà passé des commandes, celles-ci restent dans l'historique et son compte devient un compte client. Un administrateur ne peut ni supprimer son propre compte ni changer son propre rôle.
