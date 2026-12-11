@echo off
REM Arranca la demo con el .jar ya compilado. Requiere Java 21 y PostgreSQL (docker compose up -d db).
echo Abriendo el gestor de facturas en http://localhost:8080 ...
start "" http://localhost:8080
java -jar ejecutable\gestor-facturas.jar
pause
