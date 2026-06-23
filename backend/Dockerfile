# Usa uma imagem Node com suporte ao Puppeteer via Alpine
FROM node:22-alpine

# Instala o Chromium e dependências para o whatsapp-web.js funcionar
RUN apk add --no-cache \
      chromium \
      nss \
      freetype \
      harfbuzz \
      ca-certificates \
      ttf-freefont \
      nodejs \
      npm

# Informa ao Puppeteer para pular o download do Chromium e usar o do sistema
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

WORKDIR /app

# Copia apenas arquivos de dependência primeiro (Cache layer Docker)
COPY package*.json ./
COPY prisma ./prisma/

# Instala dependências usando flags legado devido a restrições do NestJS v11
RUN npm ci --legacy-peer-deps

# Gera o client do Prisma para as queries no DB
RUN npx prisma generate

# Copia o restante do código
COPY . .

# Compila o NestJS
RUN npm run build

# Porta do NestJS
EXPOSE 3000

# Comando para iniciar em produção, aplicando migrações automaticamente
CMD ["sh", "-c", "npx prisma migrate deploy && npm run start:prod"]
