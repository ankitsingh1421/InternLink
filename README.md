# 🚀 Online Internship Finder System

A full-stack web application connecting students with internship opportunities.

**Stack:** React 18 + Vite + Tailwind CSS (Frontend) · Java 17 + Spring Boot 3.2 (Backend) · MySQL 8 (Database)

---

## 📁 Project Structure

```
internship-finder/
├── frontend/                    # React + Vite application
│   ├── src/
│   │   ├── App.jsx              # Router, route protection
│   │   ├── main.jsx
│   │   ├── index.css            # Tailwind + custom CSS vars
│   │   ├── components/
│   │   │   ├── common/          # UI.jsx, Navbar, InternshipCard
│   │   │   └── layout/          # StudentLayout, CompanyLayout, AdminLayout, Sidebar
│   │   ├── context/             # AuthContext, ThemeContext
│   │   ├── pages/
│   │   │   ├── auth/            # LoginPage, RegisterPage
│   │   │   ├── student/         # Dashboard, Applications, Profile
│   │   │   ├── company/         # Dashboard, Internships, Applications, Profile, PostInternship
│   │   │   ├── admin/           # Dashboard, Users, Internships
│   │   │   ├── LandingPage.jsx
│   │   │   ├── InternshipsPage.jsx
│   │   │   └── InternshipDetailPage.jsx
│   │   └── services/
│   │       └── api.js           # Axios instance + all API calls
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── backend/                     # Spring Boot application
│   └── src/main/java/com/internship/
│       ├── InternshipFinderApplication.java
│       ├── config/              # SecurityConfig, OpenApiConfig
│       ├── controller/          # AuthController, InternshipController,
│       │                        # ApplicationController, AdminController, FileUploadController
│       ├── dto/
│       │   ├── request/         # RegisterRequest, LoginRequest, InternshipRequest,
│       │   │                    # ApplicationRequest, StudentProfileRequest, CompanyProfileRequest
│       │   └── response/        # AuthResponse, UserResponse, InternshipResponse,
│       │                        # ApplicationResponse, PagedResponse, ApiResponse
│       ├── entity/              # User, StudentProfile, CompanyProfile,
│       │                        # Internship, Application, Notification
│       ├── exception/           # GlobalExceptionHandler + custom exceptions
│       ├── repository/          # JPA repositories for all entities
│       ├── security/            # JwtUtil, JwtAuthenticationFilter, UserPrincipal, UserDetailsServiceImpl
│       └── service/
│           ├── AuthService, InternshipService, ApplicationService, NotificationService
│           └── impl/            # Implementations of all services
│
└── database/
    └── schema.sql               # Complete MySQL schema + seed data
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- Java 17+
- Maven 3.8+
- MySQL 8.0+

---

### 1. Database Setup

```sql
mysql -u root -p
source internship-finder/database/schema.sql;
```

Or manually:
```sql
CREATE DATABASE internship_finder CHARACTER SET utf8mb4;
```

---

### 2. Backend Setup

```bash
cd internship-finder/backend

# Edit database credentials
nano src/main/resources/application.properties
# → Set spring.datasource.username and spring.datasource.password

# Run the app
mvn spring-boot:run
```

Backend runs at: `http://localhost:8080/api`  
Swagger UI: `http://localhost:8080/api/swagger-ui.html`

---

### 3. Frontend Setup

```bash
cd internship-finder/frontend

# Install dependencies
npm install

# Create env file (optional)
echo "VITE_API_URL=http://localhost:8080/api" > .env.local

# Start dev server
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## 🔐 Default Credentials

| Role    | Email                          | Password      |
|---------|--------------------------------|---------------|
| Admin   | admin@internshipfinder.com     | Admin@1234    |

Register your own Student / Company accounts via `/register`.

---

## 🧩 Modules Implemented

| # | Module                    | Status |
|---|---------------------------|--------|
| 1 | User Registration         | ✅     |
| 2 | Login & JWT Auth          | ✅     |
| 3 | Student Profile           | ✅     |
| 4 | Company Profile           | ✅     |
| 5 | Internship Posting        | ✅     |
| 6 | Internship Search         | ✅     |
| 7 | Internship Listing        | ✅     |
| 8 | Application Submission    | ✅     |
| 9 | Application Management    | ✅     |
|10 | Admin Management          | ✅     |

---

## 🎨 Features

### Frontend
- ✅ React 18 + Vite + Tailwind CSS
- ✅ Dark / Light mode
- ✅ Role-based dashboards (Student / Company / Admin)
- ✅ Animated internship cards with domain, stipend, skills
- ✅ Full-featured search with filters
- ✅ Apply modal with cover letter
- ✅ Resume upload (PDF)
- ✅ Recharts bar, line, pie charts on all dashboards
- ✅ Toast notifications
- ✅ Loading skeletons
- ✅ Fully responsive design
- ✅ JWT stored in localStorage + auto-refresh

### Backend
- ✅ Spring Boot 3.2 + Java 17
- ✅ JWT authentication (access + refresh tokens)
- ✅ Spring Security with role-based method security
- ✅ Hibernate + JPA + MySQL
- ✅ BCrypt password hashing (strength 12)
- ✅ Bean validation via DTOs
- ✅ Paginated responses
- ✅ JPQL search queries with optional filters
- ✅ Async notifications
- ✅ Global exception handler
- ✅ Swagger UI / OpenAPI 3
- ✅ File upload endpoint
- ✅ CORS configured

---

## 🏗 Production Build

### Frontend
```bash
cd frontend
npm run build
# Outputs to /dist
```

### Backend
```bash
cd backend
mvn clean package -DskipTests
java -jar target/internship-finder-1.0.0.jar
```

---

## 📡 API Quick Reference

| Method | Endpoint                        | Auth     | Description               |
|--------|---------------------------------|----------|---------------------------|
| POST   | /auth/register                  | Public   | Register new user         |
| POST   | /auth/login                     | Public   | Login, get JWT            |
| POST   | /auth/refresh                   | Public   | Refresh access token      |
| GET    | /auth/me                        | Any      | Current user info         |
| GET    | /internships                    | Public   | Search internships        |
| GET    | /internships/latest             | Public   | 6 newest internships      |
| GET    | /internships/{id}               | Public   | Internship detail         |
| POST   | /internships                    | COMPANY  | Post internship           |
| PUT    | /internships/{id}               | COMPANY  | Update internship         |
| DELETE | /internships/{id}               | CO/ADMIN | Delete internship         |
| GET    | /internships/my                 | COMPANY  | Company's internships     |
| POST   | /applications                   | STUDENT  | Apply for internship      |
| GET    | /applications/my                | STUDENT  | My applications           |
| GET    | /applications/company           | COMPANY  | Company's applications    |
| PATCH  | /applications/{id}/status       | COMPANY  | Update app status         |
| PATCH  | /applications/{id}/withdraw     | STUDENT  | Withdraw application      |
| POST   | /files/upload                   | Any      | Upload file               |
| GET    | /admin/stats                    | ADMIN    | Platform statistics       |
| GET    | /admin/users                    | ADMIN    | List all users            |
| PATCH  | /admin/users/{id}/toggle        | ADMIN    | Toggle user enabled       |
| PATCH  | /admin/companies/{id}/verify    | ADMIN    | Verify company            |
| DELETE | /admin/internships/{id}         | ADMIN    | Delete any internship     |

Full documentation: [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
