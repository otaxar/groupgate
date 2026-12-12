FROM node:18-bullseye-slim

WORKDIR /app/project

COPY project/package*.json ./
RUN npm install --legacy-peer-deps

COPY project/ ./

WORKDIR /app/project/client_src
RUN npm install --legacy-peer-deps && \
    NODE_OPTIONS=--openssl-legacy-provider npm run build && \
    rm -rf ../client/* && \
    cp -r build/* ../client/

WORKDIR /app/project
EXPOSE 3000

CMD ["node", "."]
