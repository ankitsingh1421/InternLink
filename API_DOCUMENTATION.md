# Online Internship Finder System — API Documentation

Base URL: `http://localhost:8080/api`  
Auth: All protected routes require `Authorization: Bearer <accessToken>`

---

## Authentication

### POST /auth/register
Create a new user account.

**Request:**
```json
{
  "fullName": "Ankit singh",
  "email": "Ankit@example.com",
  "password": "SecurePass1!",
  "role": "STUDENT",
  "phone": "+91 9876543210"
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiJ9...",
    "tokenType": "Bearer",
    "user": {
      "id": 1,
      "email": "Ankit@example.com",
      "fullName": "Ankit singh",
      "role": "STUDENT",
      "phone": "+91 9876543210",
      "enabled": true,
      "createdAt": "2024-01-15T10:30:00"
    }
  }
}
```

---

### POST /auth/login

**Request:**
```json
{ "email": "Ankit@example.com", "password": "SecurePass1!" }
```

**Response 200:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": { "accessToken": "...", "refreshToken": "...", "tokenType": "Bearer", "user": {...} }
}
```

**Error 401:**
```json
{ "success": false, "message": "Invalid email or password" }
```

---

### POST /auth/refresh?token={refreshToken}
**Response 200:** New tokens (same structure as login)

---

### GET /auth/me  *(Authenticated)*
**Response 200:**
```json
{
  "success": true,
  "data": { "id": 1, "email": "Ankit@example.com", "fullName": "Ankit singh", "role": "STUDENT" }
}
```

---

## Internships

### GET /internships
Search internships with filters and pagination.

**Query params:**
| Param     | Type   | Description                          |
|-----------|--------|--------------------------------------|
| keyword   | string | Search in title/description/domain   |
| location  | string | Filter by location                   |
| domain    | string | Filter by domain                     |
| workMode  | enum   | ONSITE / REMOTE / HYBRID             |
| type      | enum   | FULL_TIME / PART_TIME                |
| page      | int    | 0-indexed (default: 0)               |
| size      | int    | Page size (default: 12)              |
| sort      | string | latest / stipend / views             |

**Response 200:**
```json
{
  "success": true,
  "data": {
    "content": [
      {
        "id": 5,
        "title": "React Developer Intern",
        "companyName": "TechCorp India",
        "companyLogo": "/uploads/logo/abc.png",
        "location": "Bangalore",
        "workMode": "HYBRID",
        "type": "FULL_TIME",
        "domain": "Technology",
        "stipendMin": 10000,
        "stipendMax": 20000,
        "stipendCurrency": "INR",
        "durationMonths": 3,
        "requiredSkills": ["React","JavaScript","Tailwind CSS"],
        "status": "ACTIVE",
        "applicationCount": 24,
        "viewCount": 180,
        "createdAt": "2024-01-14T08:00:00",
        "alreadyApplied": false
      }
    ],
    "page": 0,
    "size": 12,
    "totalElements": 87,
    "totalPages": 8,
    "last": false
  }
}
```

---

### GET /internships/latest
Returns 6 most recent active internships. No auth required.

---

### GET /internships/{id}
Returns full internship detail. Increments view count.

---

### POST /internships  *(COMPANY)*
Create a new internship posting.

**Request:**
```json
{
  "title": "Data Science Intern",
  "description": "Work on ML models and data pipelines...",
  "requirements": "Python, Pandas, basic ML knowledge",
  "responsibilities": "Build models, clean data, create reports",
  "location": "Remote",
  "workMode": "REMOTE",
  "type": "FULL_TIME",
  "domain": "Data Science",
  "stipendMin": 15000,
  "stipendMax": 25000,
  "stipendCurrency": "INR",
  "durationMonths": 6,
  "openings": 3,
  "startDate": "2024-02-01",
  "applicationDeadline": "2024-01-28",
  "requiredSkills": ["Python", "Pandas", "Scikit-learn"],
  "status": "ACTIVE"
}
```
**Response 201:** Full `InternshipResponse`

---

### PUT /internships/{id}  *(COMPANY — own only)*
Update internship. Same body as POST.

---

### DELETE /internships/{id}  *(COMPANY / ADMIN)*
**Response 200:** `{ "success": true, "message": "Internship deleted" }`

---

### GET /internships/my  *(COMPANY)*
Returns paginated list of company's own internships.
`?page=0&size=10`

---

## Applications

### POST /applications  *(STUDENT)*

**Request:**
```json
{
  "internshipId": 5,
  "coverLetter": "I am excited to apply for this role because...",
  "resumeUrl": "/uploads/resume/my-cv.pdf"
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Application submitted successfully",
  "data": {
    "id": 101,
    "status": "APPLIED",
    "internshipTitle": "React Developer Intern",
    "companyName": "TechCorp India",
    "appliedAt": "2024-01-15T11:00:00"
  }
}
```

**Error 409:**
```json
{ "success": false, "message": "You have already applied to this internship" }
```

---

### GET /applications/my  *(STUDENT)*
Paginated student applications. `?page=0&size=10`

---

### GET /applications/company  *(COMPANY)*
Paginated applications for all company internships. `?page=0&size=15`

---

### GET /applications/internship/{id}  *(COMPANY / ADMIN)*
Applications for a specific internship.

---

### PATCH /applications/{id}/status  *(COMPANY)*
Update application status.

`?status=SHORTLISTED&note=Strong candidate, scheduling interview`

**Valid statuses:** `APPLIED` → `UNDER_REVIEW` → `SHORTLISTED` → `INTERVIEW_SCHEDULED` → `OFFERED` / `REJECTED`

**Response 200:** Updated `ApplicationResponse`

---

### PATCH /applications/{id}/withdraw  *(STUDENT)*
**Response 200:** Updated application with status `WITHDRAWN`

---

## File Upload

### POST /files/upload  *(Authenticated)*
Multipart form upload.

**Form fields:**
- `file`: The file (PDF for resume, image for logo)
- `type`: `resume` / `logo` / `profile`

**Response 200:**
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": { "url": "/uploads/resume/abc123.pdf", "filename": "abc123.pdf" }
}
```

**Constraints:**
- Max size: 10 MB
- Resume must be `.pdf`

---

## Student Profile

### GET /student/profile  *(STUDENT)*
```json
{
  "success": true,
  "data": {
    "id": 3,
    "university": "IIT Bombay",
    "degree": "B.Tech",
    "major": "Computer Science",
    "graduationYear": 2025,
    "bio": "Passionate about building scalable applications...",
    "resumeUrl": "/uploads/resume/abc.pdf",
    "linkedinUrl": "https://linkedin.com/in/Ankit",
    "githubUrl": "https://github.com/Ankit",
    "skills": ["React", "Spring Boot", "MySQL"],
    "gpa": 8.7,
    "location": "Mumbai"
  }
}
```

### PUT /student/profile  *(STUDENT)*
Update student profile. Body: same fields.

---

## Company Profile

### GET /company/profile  *(COMPANY)*
### PUT /company/profile  *(COMPANY)*
### GET /company/stats  *(COMPANY)*

---

## Notifications

### GET /notifications  *(Authenticated)*
`?page=0&size=20`

### PATCH /notifications/read-all  *(Authenticated)*
Mark all notifications as read.

### GET /notifications/unread-count  *(Authenticated)*
```json
{ "success": true, "data": 5 }
```

---

## Admin

### GET /admin/stats  *(ADMIN)*
```json
{
  "success": true,
  "data": {
    "totalUsers": 1250,
    "totalStudents": 1100,
    "totalCompanies": 148,
    "activeInternships": 312,
    "totalApplications": 4850,
    "pendingApplications": 890,
    "internshipsByDomain": [["Technology", 140], ["Marketing", 52], ["Design", 38]]
  }
}
```

### GET /admin/users  *(ADMIN)*
`?page=0&size=20`

### PATCH /admin/users/{id}/toggle  *(ADMIN)*
Enable or disable a user account.

### PATCH /admin/companies/{id}/verify  *(ADMIN)*
`?status=VERIFIED`  (or `REJECTED`)

### DELETE /admin/internships/{id}  *(ADMIN)*

---

## Error Responses

All errors follow the same envelope:

```json
{
  "success": false,
  "message": "Descriptive error message",
  "timestamp": "2024-01-15T11:00:00"
}
```

**Validation errors (400) include a `data` map:**
```json
{
  "success": false,
  "message": "Validation failed",
  "data": {
    "email": "Invalid email format",
    "password": "Password must be at least 8 characters"
  }
}
```

| HTTP Code | Meaning                              |
|-----------|--------------------------------------|
| 200       | Success                              |
| 201       | Created                              |
| 400       | Bad Request / Validation Error       |
| 401       | Unauthorized (no / invalid token)    |
| 403       | Forbidden (wrong role)               |
| 404       | Resource not found                   |
| 409       | Conflict (duplicate)                 |
| 413       | File too large                       |
| 500       | Internal Server Error                |

---

## Swagger UI
Available at: `http://localhost:8080/api/swagger-ui.html`  
API Docs JSON: `http://localhost:8080/api/api-docs`
