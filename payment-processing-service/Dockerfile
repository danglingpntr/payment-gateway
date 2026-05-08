FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /workspace
COPY pom.xml .
COPY shared-libs/pom.xml shared-libs/pom.xml
COPY shared-libs/src shared-libs/src
COPY payment-processing-service/pom.xml payment-processing-service/pom.xml
COPY payment-processing-service/src payment-processing-service/src
RUN mvn install -N -q && \
    mvn -f shared-libs/pom.xml install -q -DskipTests && \
    mvn -f payment-processing-service/pom.xml package spring-boot:repackage -q -DskipTests

FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
COPY --from=build /workspace/payment-processing-service/target/*.jar app.jar
EXPOSE 8082
ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
