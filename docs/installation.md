# Installation

## Avec Docker

À la racine du dépôt :

```bash
docker compose up --build
```

| Service | Adresse |
|---|---|
| Site | <http://localhost:3000> |
| Emails (Mailhog) | <http://localhost:8025> |

L'API et PostgreSQL ne sont pas exposés sur la machine. L'API reste joignable à travers le site, sous <http://localhost:3000/api>.

Les valeurs par défaut suffisent pour un essai local. Pour les changer, créer un fichier `.env` à côté de `docker-compose.yml` :

| Variable | Défaut | Rôle |
|---|---|---|
| `POSTGRES_USER` | `postgres` | utilisateur de la base |
| `POSTGRES_PASSWORD` | voir `docker-compose.yml` | mot de passe de la base |
| `FRONTEND_PORT` | `3000` | port du site |
| `FRONTEND_URL` | `http://localhost:3000` | adresse du site écrite dans les emails d'activation |
| `APPLICATION_SECURITY_JWT_SECRET_KEY` | clé de `application.properties` | clé de signature des jetons, en Base64, 256 bits minimum |

Si `FRONTEND_PORT` change, adapter aussi `FRONTEND_URL`. Sinon, les liens d'activation pointeront vers l'ancien port.

La clé JWT et le mot de passe par défaut sont publics, puisqu'ils sont dans le dépôt. Il faut les remplacer avant toute mise en ligne. Cette commande génère une clé valable :

```bash
openssl rand -base64 32
```

### Repartir d'une base neuve

Les scripts SQL ne s'exécutent qu'à la création du volume. Pour les rejouer, supprimer ce volume. Toutes les données enregistrées sont alors perdues.

```bash
docker compose down -v
docker compose up --build
```

## Sans Docker

Outils nécessaires :

- Java 17 ou plus récent, et Maven
- Node.js 22
- PostgreSQL
- [Mailhog](https://github.com/mailhog/MailHog)

### 1. Créer la base

```bash
createdb -h localhost -U postgres fast_food_db
psql -h localhost -U postgres -d fast_food_db -f sql/create.sql
psql -h localhost -U postgres -d fast_food_db -f sql/insert.sql
```

`create.sql` commence par supprimer les tables existantes. Le relancer sur une base déjà utilisée efface son contenu.

### 2. Lancer Mailhog

```bash
mailhog
```

Il reçoit les emails sur le port 1025 et les affiche sur <http://localhost:8025>.

### 3. Lancer l'API

```bash
cd fast_food_backend
mvn spring-boot:run
```

L'API écoute sur <http://localhost:8080>. Ses réglages sont dans `src/main/resources/application.properties`. Si les identifiants PostgreSQL sont différents, les passer en variables d'environnement évite de modifier ce fichier :

```bash
SPRING_DATASOURCE_USERNAME=mon_utilisateur SPRING_DATASOURCE_PASSWORD=mon_mot_de_passe mvn spring-boot:run
```

### 4. Lancer le site

```bash
cd fast_food_frontend
npm install
npm run dev
```

Le site est sur <http://localhost:5173>.

## Problèmes courants

### Le navigateur affiche une erreur CORS

Hors Docker, l'API n'accepte que l'origine `http://localhost:5173`. Vite choisit un autre port quand celui-ci est occupé : libérer le port 5173, ou modifier l'origine autorisée dans `CorsConfig.java`.

### L'API s'arrête au démarrage avec une erreur de schéma

Hibernate compare les tables aux entités Java sans rien modifier (`ddl-auto=validate`). L'erreur indique la table ou la colonne en cause. Sur une base sans données à garder, rejouer `create.sql` puis `insert.sql`.

### La connexion est refusée après une inscription

Le compte doit d'abord être activé avec le lien reçu par email, visible dans Mailhog. Ce lien expire au bout de 24 heures.

### Un port est déjà utilisé

Avec Docker, `FRONTEND_PORT` change le port du site. Le port 8025 de Mailhog est fixé dans `docker-compose.yml`.
