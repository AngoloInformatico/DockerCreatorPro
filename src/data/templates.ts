import { RuntimeEnv } from '../types';

export interface RuntimeTemplate {
  id: RuntimeEnv;
  name: string;
  category: string;
  defaultPort: number;
  dockerfile: string;
  composeTemplate: string;
  description: string;
  detectFiles: string[];
}

export const RUNTIME_TEMPLATES: Record<RuntimeEnv, RuntimeTemplate> = {
  nodejs: {
    id: 'nodejs',
    name: 'Node.js / Express / Next.js',
    category: 'JavaScript & TypeScript',
    defaultPort: 3000,
    detectFiles: ['package.json', 'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml'],
    description: 'Ambiente multi-stage ottimizzato con Alpine Linux, caching di npm install e utente non-root.',
    dockerfile: `# Dockerfile generato da DockerCreatorPro per ZimaOS
# Multi-stage build per Node.js
FROM node:20-alpine AS builder
WORKDIR /app

# Copia i manifesti delle dipendenze per sfruttare la cache dei layer
COPY package*.json ./
RUN npm ci --omit=dev || npm install --production

# Copia il codice sorgente
COPY . .

# Stage finale runtime leggero
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Creazione utente con permessi limitati per sicurezza
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 appuser

COPY --from=builder --chown=appuser:nodejs /app ./

USER appuser
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \\
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

CMD ["npm", "start"]
`,
    composeTemplate: `version: '3.8'
name: {{APP_NAME}}
services:
  app:
    image: {{IMAGE_TAG}}
    container_name: {{APP_NAME}}
    restart: unless-stopped
    ports:
      - "{{HOST_PORT}}:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
    volumes:
      - /DATA/AppData/{{APP_NAME}}/data:/app/data
    networks:
      - zimaos_default

networks:
  zimaos_default:
    external: true

x-casaos:
  title:
    en_us: {{APP_TITLE}}
  icon: {{APP_ICON}}
  scheme: http
  port: {{HOST_PORT}}
  index: /
  category: Utility
`,
  },
  fastapi: {
    id: 'fastapi',
    name: 'Python FastAPI / Uvicorn',
    category: 'Python Backend',
    defaultPort: 8000,
    detectFiles: ['requirements.txt', 'main.py', 'pyproject.toml', 'Pipfile'],
    description: 'FastAPI moderno con Uvicorn worker asincroni, gestione wheels compilati e healthcheck endpoint.',
    dockerfile: `# Dockerfile generato da DockerCreatorPro per ZimaOS
FROM python:3.11-slim AS builder

WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends gcc libpq-dev && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

# Stage di produzione
FROM python:3.11-slim AS runner
WORKDIR /app

# Copia pacchetti installati dallo stage builder
COPY --from=builder /root/.local /root/.local
ENV PATH=/root/.local/bin:$PATH
ENV PYTHONUNBUFFERED=1

COPY . .

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=3s \\
  CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/docs')" || exit 1

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
`,
    composeTemplate: `version: '3.8'
name: {{APP_NAME}}
services:
  app:
    image: {{IMAGE_TAG}}
    container_name: {{APP_NAME}}
    restart: unless-stopped
    ports:
      - "{{HOST_PORT}}:8000"
    volumes:
      - /DATA/AppData/{{APP_NAME}}/data:/app/data
    networks:
      - zimaos_default

networks:
  zimaos_default:
    external: true

x-casaos:
  title:
    en_us: {{APP_TITLE}}
  icon: {{APP_ICON}}
  scheme: http
  port: {{HOST_PORT}}
  index: /docs
  category: Developer
`,
  },
  python: {
    id: 'python',
    name: 'Python Flask / Generic App',
    category: 'Python',
    defaultPort: 5000,
    detectFiles: ['app.py', 'wsgi.py', 'setup.py'],
    description: 'Applicazione Python Flask con server Gunicorn/WSGI ad alte prestazioni.',
    dockerfile: `# Dockerfile generato da DockerCreatorPro per ZimaOS
FROM python:3.11-alpine
WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000
CMD ["python", "app.py"]
`,
    composeTemplate: `version: '3.8'
name: {{APP_NAME}}
services:
  app:
    image: {{IMAGE_TAG}}
    container_name: {{APP_NAME}}
    restart: unless-stopped
    ports:
      - "{{HOST_PORT}}:5000"
    volumes:
      - /DATA/AppData/{{APP_NAME}}/data:/app/data

x-casaos:
  title:
    en_us: {{APP_TITLE}}
  icon: {{APP_ICON}}
  scheme: http
  port: {{HOST_PORT}}
  index: /
`,
  },
  go: {
    id: 'go',
    name: 'Go (Golang) Microservice',
    category: 'Compiled / High Performance',
    defaultPort: 8080,
    detectFiles: ['go.mod', 'go.sum', 'main.go'],
    description: 'Compilazione statica in binario CGO_ENABLED=0 e deployment su immagine scratch/distroless ultra-leggera (<15MB).',
    dockerfile: `# Dockerfile generato da DockerCreatorPro per ZimaOS
FROM golang:1.22-alpine AS builder
WORKDIR /app
COPY go.* ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-w -s" -o server .

# Container scratch iper-leggero
FROM alpine:3.19
WORKDIR /app
RUN apk --no-cache add ca-certificates tzdata
COPY --from=builder /app/server .

EXPOSE 8080
CMD ["./server"]
`,
    composeTemplate: `version: '3.8'
name: {{APP_NAME}}
services:
  app:
    image: {{IMAGE_TAG}}
    container_name: {{APP_NAME}}
    restart: unless-stopped
    ports:
      - "{{HOST_PORT}}:8080"
    volumes:
      - /DATA/AppData/{{APP_NAME}}/storage:/app/storage

x-casaos:
  title:
    en_us: {{APP_TITLE}}
  icon: {{APP_ICON}}
  scheme: http
  port: {{HOST_PORT}}
  index: /
`,
  },
  rust: {
    id: 'rust',
    name: 'Rust (Actix / Axum)',
    category: 'Compiled / Memory Safe',
    defaultPort: 8080,
    detectFiles: ['Cargo.toml', 'Cargo.lock'],
    description: 'Compilazione con cargo build --release e binary distroless minimale.',
    dockerfile: `# Dockerfile generato da DockerCreatorPro per ZimaOS
FROM rust:1.77-alpine AS builder
WORKDIR /app
RUN apk add --no-cache musl-dev
COPY Cargo.* ./
COPY src ./src
RUN cargo build --release

FROM alpine:3.19
WORKDIR /app
COPY --from=builder /app/target/release/app .
EXPOSE 8080
CMD ["./app"]
`,
    composeTemplate: `version: '3.8'
name: {{APP_NAME}}
services:
  app:
    image: {{IMAGE_TAG}}
    container_name: {{APP_NAME}}
    restart: unless-stopped
    ports:
      - "{{HOST_PORT}}:8080"

x-casaos:
  title:
    en_us: {{APP_TITLE}}
  icon: {{APP_ICON}}
  scheme: http
  port: {{HOST_PORT}}
  index: /
`,
  },
  php: {
    id: 'php',
    name: 'PHP 8.3 / Apache / Laravel',
    category: 'Web Application',
    defaultPort: 80,
    detectFiles: ['composer.json', 'index.php', 'artisan'],
    description: 'PHP con Apache / FPM e moduli estesi per gestione database MySQL/PostgreSQL.',
    dockerfile: `# Dockerfile generato da DockerCreatorPro per ZimaOS
FROM php:8.3-apache
WORKDIR /var/www/html

RUN a2enmod rewrite headers
RUN docker-php-ext-install pdo pdo_mysql opcache

COPY . /var/www/html/
RUN chown -R www-data:www-data /var/www/html

EXPOSE 80
`,
    composeTemplate: `version: '3.8'
name: {{APP_NAME}}
services:
  app:
    image: {{IMAGE_TAG}}
    container_name: {{APP_NAME}}
    restart: unless-stopped
    ports:
      - "{{HOST_PORT}}:80"
    volumes:
      - /DATA/AppData/{{APP_NAME}}/html:/var/www/html

x-casaos:
  title:
    en_us: {{APP_TITLE}}
  icon: {{APP_ICON}}
  scheme: http
  port: {{HOST_PORT}}
  index: /
`,
  },
  'static-nginx': {
    id: 'static-nginx',
    name: 'Static Web / Nginx (React, Vue, HTML5)',
    category: 'Frontend & Static Assets',
    defaultPort: 80,
    detectFiles: ['index.html', 'vite.config.ts', 'dist', 'build'],
    description: 'Server Web Nginx ad alta efficienza per Single Page Application e siti web statici.',
    dockerfile: `# Dockerfile generato da DockerCreatorPro per ZimaOS
FROM nginx:alpine
COPY . /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf || true
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
`,
    composeTemplate: `version: '3.8'
name: {{APP_NAME}}
services:
  app:
    image: {{IMAGE_TAG}}
    container_name: {{APP_NAME}}
    restart: unless-stopped
    ports:
      - "{{HOST_PORT}}:80"

x-casaos:
  title:
    en_us: {{APP_TITLE}}
  icon: {{APP_ICON}}
  scheme: http
  port: {{HOST_PORT}}
  index: /
`,
  },
  java: {
    id: 'java',
    name: 'Java / Spring Boot',
    category: 'Enterprise / JVM',
    defaultPort: 8080,
    detectFiles: ['pom.xml', 'build.gradle', 'gradlew'],
    description: 'OpenJDK 21 Eclipse Temurin con multi-stage Maven/Gradle build.',
    dockerfile: `# Dockerfile generato da DockerCreatorPro per ZimaOS
FROM maven:3.9-eclipse-temurin-21-alpine AS builder
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src ./src
RUN mvn package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=builder /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
`,
    composeTemplate: `version: '3.8'
name: {{APP_NAME}}
services:
  app:
    image: {{IMAGE_TAG}}
    container_name: {{APP_NAME}}
    restart: unless-stopped
    ports:
      - "{{HOST_PORT}}:8080"

x-casaos:
  title:
    en_us: {{APP_TITLE}}
  icon: {{APP_ICON}}
  scheme: http
  port: {{HOST_PORT}}
  index: /
`,
  },
  dotnet: {
    id: 'dotnet',
    name: '.NET 8 / ASP.NET Core',
    category: 'Microsoft .NET',
    defaultPort: 8080,
    detectFiles: ['*.csproj', '*.sln'],
    description: 'ASP.NET Core 8.0 Alpine con compattazione e compilazione release.',
    dockerfile: `# Dockerfile generato da DockerCreatorPro per ZimaOS
FROM mcr.microsoft.com/dotnet/sdk:8.0-alpine AS build
WORKDIR /src
COPY *.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0-alpine
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "app.dll"]
`,
    composeTemplate: `version: '3.8'
name: {{APP_NAME}}
services:
  app:
    image: {{IMAGE_TAG}}
    container_name: {{APP_NAME}}
    restart: unless-stopped
    ports:
      - "{{HOST_PORT}}:8080"

x-casaos:
  title:
    en_us: {{APP_TITLE}}
  icon: {{APP_ICON}}
  scheme: http
  port: {{HOST_PORT}}
  index: /
`,
  },
  custom: {
    id: 'custom',
    name: 'Dockerfile Personalizzato / Arbitrario',
    category: 'Personalizzato',
    defaultPort: 8080,
    detectFiles: ['Dockerfile'],
    description: 'Configura liberamente qualsiasi istruzione Dockerfile e impostazione porte.',
    dockerfile: `# Dockerfile personalizzato
FROM alpine:latest
WORKDIR /app
RUN apk add --no-cache bash curl
COPY . .
EXPOSE 8080
CMD ["sh", "-c", "echo 'Container in esecuzione' && sleep infinity"]
`,
    composeTemplate: `version: '3.8'
name: {{APP_NAME}}
services:
  app:
    image: {{IMAGE_TAG}}
    container_name: {{APP_NAME}}
    restart: unless-stopped
    ports:
      - "{{HOST_PORT}}:8080"

x-casaos:
  title:
    en_us: {{APP_TITLE}}
  icon: {{APP_ICON}}
  scheme: http
  port: {{HOST_PORT}}
  index: /
`,
  },
};
