# Dockerfile para el microservicio
FROM node:18-alpine

# Crear directorio de aplicación
WORKDIR /usr/src/app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm ci --only=production

# Copiar código fuente
COPY src/ ./src/

# Exponer puertos
EXPOSE 3000

# Variables de entorno por defecto
ENV NODE_ENV=production
ENV PORT=3000

# Usuario no root para seguridad
USER node

# Comando de inicio
CMD ["node", "src/infrastructure/server.js"]
