# RubixResearch - Research Paper Management Portal

A full-stack research paper management system with a **Spring Boot** backend and **React + TypeScript** frontend.

## Tech Stack

**Backend**
- Java 21, Spring Boot 4.0.2
- Spring Security + JWT authentication
- MongoDB (Spring Data MongoDB)
- Apache PDFBox 3.0.1 (PDF text extraction)
- Lombok, Bean Validation
- Spring Actuator + Micrometer (OTLP, Prometheus)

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
│   ├── pdf/
│   │   ├── dto/                        # PdfExtractionResponse
│   │   ├── PdfController.java          # POST /api/pdf/extract-text
│   │   └── PdfTextExtractorService.java # Apache PDFBox text extraction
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
├── frontend/
│   ├── src/
│   │   ├── api/                        # authApi.ts, paperApi.ts (Axios REST clients)
│   │   ├── components/                 # UI components (PaperCard, SideNavBar, TopNavBar, PdfViewerModal, etc.)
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

### PDF Extractor — `/api/pdf`
| Method | Path | Access |
|--------|------|--------|
| POST | `/extract-text` | Public / Authenticated |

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

## Setup & Running

**Backend**
```bash
./mvnw spring-boot:run
```
*Note: Requires `src/main/resources/application.properties` configured with MongoDB connection details and JWT secret.*

Run backend tests:
```bash
./mvnw test
```

**Frontend**
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Demo Video & Img

<video src="demo/2026-08-01 15-52-48.mp4" controls="controls" style="max-width: 100%;">
</video>

<img src="demo/Screenshot_20260801_15322834.png" alt="App Screenshot" width="50%" align="center" />

<img src="demo/Screenshot_20260801_15364214.png" alt="App Screenshot" width="50%" align="center" />