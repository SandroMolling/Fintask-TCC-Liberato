# Imagem do back-end para hospedagem (Render e semelhantes).
# 1ª etapa: compila o projeto e gera o .jar.
FROM maven:3.9-eclipse-temurin-21 AS construcao
WORKDIR /app
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src src
RUN mvn -q -B -DskipTests package

# 2ª etapa: imagem final, só com o Java e o .jar.
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=construcao /app/target/backend-0.0.1-SNAPSHOT.jar app.jar
# Limita a memória do Java ao que o plano gratuito oferece (512 MB).
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=70"
# A porta vem da variável PORT, definida pelo serviço de hospedagem.
CMD ["java", "-jar", "app.jar"]
