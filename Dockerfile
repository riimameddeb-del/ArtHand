# Image de production d'ArtHand (front React compilé + API Express)
FROM node:20-alpine

WORKDIR /app

# Dépendances (le build a besoin de vite / esbuild)
COPY package*.json ./
RUN npm ci

# Code source puis compilation : front dans dist/, serveur dans dist/server.cjs
COPY . .
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000

CMD ["npm", "start"]
