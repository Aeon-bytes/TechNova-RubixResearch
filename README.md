# RubixResearch - Research Paper Management Portal

A full-stack research paper management system with a **Spring Boot** backend and **React + TypeScript** frontend.

## Tech Stack

**Backend**
- Java 21, Spring Boot 4.0.2
- Spring Security + JWT authentication
- MongoDB (Spring Data MongoDB)
- Lombok, Bean Validation
- Spring Actuator + Micrometer (OTLP)

**Frontend**
- React 19, TypeScript, Vite
- Tailwind CSS, Lucide React, Motion
- Express.js dev server

## Project Structure

```
technova-rubixresearch/
├── src/main/java/com/rubixresearch/
│   ├── auth/
│   │   ├── dto/                        # AuthRequestDTO, AuthResponseDTO, RegisterRequestDTO
│   │   └── AuthController.java         # POST /api/auth/register, /api/auth/login
│   ├── paper/
│   │   ├── dto/                        # PaperRequestDTO, PaperResponseDTO, ReviewRequestDTO
│   │   ├── Paper.java
│   │   ├── PaperReview.java
│   │   ├── PaperController.java        # REST Controller
│   │   ├── PaperRepo.java
│   │   └── PaperService.java
│   ├── users/
│   │   ├── dto/                        # UserRequestDTO, UserResponseDTO
│   │   ├── User.java
│   │   ├── UserRole.java
│   │   ├── UserController.java         # REST Controller
│   │   ├── UserRepo.java
│   │   └── UserService.java
│   ├── security/
│   │   ├── JwtService.java
│   │   ├── JwtAuthenticationFilter.java
│   │   ├── CustomUserDetailsService.java
│   │   ├── SecurityConfig.java
│   │   ├── UserAuthorization.java
│   │   └── MessageDigestHelper.java
│   ├── exception/
│   │   ├── GlobalExceptionHandler.java
│   │   ├── ApiError.java
│   │   └── ResourceNotFoundException.java
│   └── ResearchApplication.java
├── Front-End/
│   ├── src/
│   │   ├── components/                 # UI components (PaperCard, SideNavBar, etc.)
│   │   ├── data/mockData.ts
│   │   ├── types.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── server.ts                       # Express dev server
│   ├── vite.config.ts
│   └── package.json
├── pom.xml
└── README.md
```

## Roles

| Role | Permissions |
|------|-------------|
| `STUDENT` | View papers, manage personal library |
| `STAFF` | View papers, submit reviews |
| `ADMIN` | Full access — manage papers, users, assign reviewers |

## API Endpoints

### Auth — `/api/auth`
| Method | Path | Access |
|--------|------|--------|
| POST | `/register` | Public |
| POST | `/login` | Public |

### Papers — `/api/v1/papers`
| Method | Path | Role |
|--------|------|------|
| GET | `/` | STUDENT, STAFF, ADMIN |
| GET | `/{paperId}` | STUDENT, STAFF, ADMIN |
| POST | `/` | ADMIN |
| PUT | `/{paperId}` | ADMIN |
| DELETE | `/{paperId}` | ADMIN |
| POST | `/{paperId}/assign-reviewer/{staffUserId}` | ADMIN |
| POST | `/{paperId}/reviews` | STAFF, ADMIN |
| GET | `/library/me` | STUDENT |
| POST | `/{paperId}/library` | STUDENT |
| DELETE | `/{paperId}/library` | STUDENT |

### Users — `/api/v1/users`
| Method | Path | Role |
|--------|------|------|
| GET | `/` | ADMIN |
| GET | `/{userId}` | ADMIN or self |
| POST | `/` | ADMIN |
| PUT | `/{userId}` | ADMIN |
| PATCH | `/{userId}/role` | ADMIN |
| DELETE | `/{userId}` | ADMIN |

## Setup

**Backend**
```bash
./mvnw spring-boot:run
```
Requires `src/main/resources/application.properties` with MongoDB URI and JWT secret.

**Frontend**
```bash
cd Front-End
cp .env.example .env   # add GEMINI_API_KEY and APP_URL
npm install
npm run dev
```
