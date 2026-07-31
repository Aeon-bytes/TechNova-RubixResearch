# RubixResearch - Research Paper Management Portal

Built with **Spring Boot**.
## Project Structure

```
Library-Management/
├── src/
│   └── main/
│       ├── java/com/rpmp/
│       │   ├── paper/
|       |   |   ├── dto/                 # Data Transfer Oject
|       |   |   |   ├── PaperResponseDTO.java
|       |   |   |   ├── PaperRequestDTO.java
│       │   │   ├── Paper.java            # Entity
│       │   │   ├── PaperController.java  # REST Controller
│       │   │   ├── PaperRepo.java        # JPA Repository
│       │   │   └── PaperService.java     # Business Logic
│       │   ├── Members/
|       |   |   ├── dto/
|       |   |   |   ├── UserResponseDTO.java
|       |   |   |   ├── UserRequestDTO.java
│       │   │   ├── User.java
│       │   │   ├── UserController.java
│       │   │   ├── UserRepo.java
│       │   │   └── UserService.java
│       │   └── RPMPApplication.java  # Main Application
│       └── resources/
│           ├── application.properties (Not attached in this repo)
│           └── static/
├── docker-compose.yml (Not attached in this repo)
└── pom.xml
```
