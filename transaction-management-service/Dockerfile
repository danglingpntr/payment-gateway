FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /workspace
COPY pom.xml .
COPY shared-libs/pom.xml shared-libs/pom.xml
COPY shared-libs/src shared-libs/src
COPY transaction-management-service/pom.xml transaction-management-service/pom.xml
COPY transaction-management-service/src transaction-management-service/src
RUN mvn install -N -q && \
    mvn -f shared-libs/pom.xml install -q -DskipTests && \
    mvn -f transaction-management-service/pom.xml package spring-boot:repackage -q -DskipTests

FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
COPY --from=build /workspace/transaction-management-service/target/*.jar app.jar
EXPOSE 8084
ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
