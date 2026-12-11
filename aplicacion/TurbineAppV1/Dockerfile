# 1) Interfaz web (React) → se compila dentro de los recursos estáticos del backend
FROM node:22-alpine AS web
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

# 2) Backend (Spring Boot) con la web incluida → un solo .jar
FROM maven:3.9-eclipse-temurin-21 AS backend
WORKDIR /app/backend
COPY backend/pom.xml ./
RUN mvn -q -B dependency:go-offline
COPY backend/src ./src
COPY --from=web /app/backend/src/main/resources/static ./src/main/resources/static
RUN mvn -q -B package -DskipTests

# 3) Imagen final, solo con Java
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=backend /app/backend/target/gestor-facturas.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
