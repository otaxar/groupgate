FROM node:18-bullseye-slim

WORKDIR /app/project

COPY project/package*.json ./
RUN npm install --legacy-peer-deps

COPY project/ ./

WORKDIR /app/project/client_src
RUN npm install --legacy-peer-deps && \
    npm run build

WORKDIR /app/project
EXPOSE 3000

CMD ["node", "."]
