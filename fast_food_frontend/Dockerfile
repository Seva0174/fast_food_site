# Étape 1 : build de l'application React avec Vite
FROM node:22-alpine AS build
WORKDIR /app

# Dépendances d'abord, pour profiter du cache Docker
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Adresse de l'API intégrée au build. Par défaut « /api » : Nginx la redirige vers le backend.
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# Étape 2 : service des fichiers statiques avec Nginx
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
