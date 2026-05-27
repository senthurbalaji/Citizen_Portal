# 🏛️ CityZen — Modern GovTech Citizen & Civic Portal

[![React](https://img.shields.io/badge/React-19.2-blue?logo=react&style=for-the-badge)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-Rolldown-purple?logo=vite&style=for-the-badge)](https://vite.dev)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.x-green?logo=springboot&style=for-the-badge)](https://spring.io/projects/spring-boot)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-orange?logo=mysql&style=for-the-badge)](https://www.mysql.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-6.0-brightgreen?logo=mongodb&style=for-the-badge)](https://www.mongodb.com)

**CityZen** is a high-fidelity, microservices-driven citizen engagement and civic administration platform. Styled with a premium **GovTech Royal Blue** design system, CityZen bridges the communication gap between citizens, municipal staff, and local administrators. It offers transparent, real-time complaint tracking, scheduled utility service bookings, and a unified public broadcasting system.

---

## 🗺️ System Architecture

CityZen utilizes a microservices-based backend orchestrating separate functional domains, connected to a responsive React SPA frontend.

```mermaid
graph TD
    %% Frontend
    FE[React SPA Client - Port 5173]

    %% API Axios Gateways
    subgraph Frontend API Gateway Instances
        A_API[authApi - Port 8081]
        U_API[utilityApi - Port 8082]
        AL_API[alertApi - Port 8083]
        C_API[complaintApi - Port 8084]
        P_API[paymentApi - Port 8085]
    end

    %% Backend Microservices
    subgraph Microservices Layer
        AuthSvc[Auth Service]
        UtilSvc[Utility Service]
        AlertSvc[Alert Service]
        ComplSvc[Complaint Service]
        PaySvc[Payment Service]
    end

    %% Databases
    subgraph Databases
        MySQL[(MySQL: citizenauth)]
        MongoDB_U[(MongoDB: utilitydb)]
        MongoDB_A[(MongoDB: alertdb)]
        MongoDB_C[(MongoDB: complaint)]
        MongoDB_P[(MongoDB: paymentdb)]
    end

    %% Connections
    FE --> A_API & U_API & AL_API & C_API & P_API
    A_API --> AuthSvc
    U_API --> UtilSvc
    AL_API --> AlertSvc
    C_API --> ComplSvc
    P_API --> PaySvc

    AuthSvc --> MySQL
    UtilSvc --> MongoDB_U
    AlertSvc --> MongoDB_A
    ComplSvc --> MongoDB_C
    PaySvc --> MongoDB_P

    %% Styling
    style FE fill:#0d6efd,stroke:#0a58ca,stroke-width:2px,color:#fff
    style AuthSvc fill:#2e7d32,stroke:#1b5e20,color:#fff
    style UtilSvc fill:#2e7d32,stroke:#1b5e20,color:#fff
    style AlertSvc fill:#2e7d32,stroke:#1b5e20,color:#fff
    style ComplSvc fill:#2e7d32,stroke:#1b5e20,color:#fff
    style PaySvc fill:#2e7d32,stroke:#1b5e20,color:#fff
```

---

## 🌟 Role-Based Features Matrix

CityZen provides three tailored workspaces based on authenticated user roles:

### 👤 Citizen Workspace
*   **Dynamic Dashboard:** Real-time statistics of complaints, active utility service requests, and quick-access widgets.
*   **Complaint Resolution Center:** Register municipal issues with specific categories, priority, and location coordinates. Check status changes in real-time.
*   **Utility Booking Engine:** Reserve services like waste removal, public infrastructure repairs, water tanker service, and electrical maintenance. Includes payment processing steps.
*   **Public Bulletin:** Stay updated with emergency broadcasts and scheduled local civic news alerts.

### 👷 Municipal Staff Workspace
*   **Work Schedule:** Structured calendar of assigned maintenance tasks and complaint investigations.
*   **Action Center:** Claim complaints, update statuses (In Progress, Resolved, Pending Info), and document completion details.
*   **Utility Job Dispatch:** Manage and execute citizen utility bookings assigned directly to their team.
*   **Resolved History:** Track resolved complaint metrics, client satisfaction ratings, and historical performance logs.

### 🛡️ Admin Workspace
*   **Analytics Dashboard:** Visual representation of complaint categories, average resolution times, and active service bookings.
*   **User Lifecycle Management:** Create and onboard staff accounts, manage citizen databases, and modify security policies.
*   **Civic Routing Control:** Review newly submitted complaints and manually route/assign them to qualified staff.
*   **Broadcasting Console:** Compose and publish global news updates and critical emergency alerts targeted at specific user demographics.

---

## 🛠️ Microservice Directory & Ports

| Service Name | Port | Primary Database | Key Responsibilities |
| :--- | :--- | :--- | :--- |
| **`auth-service`** | `8081` | MySQL (`citizenauth`) | User login, registration, JWT issuance, profile updates, role security. |
| **`utilityservice`** | `8082` | MongoDB (`utilitydb`) | Utility categories, booking reservations, schedule assignments. |
| **`Alertservice`** | `8083` | MongoDB (`alertdb`) | Emergency alerts broadcasting, scheduling alerts, civic news updates. |
| **`ComplaintService`**| `8084` | MongoDB (`complaint`) | Complaint registration, lifecycle state updates, staff assignments. |
| **`paymentservice`** | `8085` | MongoDB (`paymentdb`) | Booking transaction logging, mock payment validation. |
| **`FrontEnd2` (React/Vite)** | `5173` | *Browser Local Storage* | UI rendering, role-based routing, JWT state persistence. |

---

## 💻 Technology Stack

### Frontend Client
*   **Library:** React 19 (Functional Components, Hooks)
*   **Router:** React Router Dom v7 (Role-based Protected Routes)
*   **Styling:** Custom CSS + Bootstrap 5 (Responsive Layouts)
*   **Animations:** Framer Motion (Transitions, Micro-animations)
*   **Data Visualization:** Recharts (Admin analytics & complaint distributions)
*   **Icons:** Lucide React & React Icons

### Backend Services
*   **Framework:** Java Spring Boot 3.x
*   **Build Tool:** Maven
*   **Security:** Spring Security with JSON Web Tokens (JWT)
*   **ORM / Drivers:** Spring Data JPA (Hibernate), Spring Data MongoDB

---

## 🚀 Setup & Execution Guide

### 📋 Prerequisites
Ensure you have the following installed on your machine:
*   [Java JDK 17 or higher](https://adoptium.net/)
*   [Apache Maven 3.8+](https://maven.apache.org/)
*   [Node.js 18+](https://nodejs.org/)
*   [MySQL Server](https://www.mysql.com/downloads/)
*   [MongoDB Community Server](https://www.mongodb.com/try/download/community)

---

### 1️⃣ Database Initialization

#### MySQL Setup
1. Launch MySQL CLI or MySQL Workbench.
2. Run the query:
   ```sql
   CREATE DATABASE citizenauth;
   ```
3. Verify that your MySQL server is running on `localhost:3306` with the username `root` and password `admin` (or update `Backend/auth-service/src/main/resources/application.properties` to match your credentials).

#### MongoDB Setup
1. Ensure your MongoDB daemon is running locally:
   ```bash
   mongod
   ```
2. Databases (`utilitydb`, `alertdb`, `complaint`, `paymentdb`) will be automatically created on runtime when documents are first saved.

---

### 2️⃣ Running Backend Microservices
Run the following Maven commands in separate terminal sessions for each microservice directory inside `Backend/`:

```bash
# 1. Start Auth Service (Port 8081)
cd Backend/auth-service
./mvnw spring-boot:run

# 2. Start Utility Service (Port 8082)
cd ../utilityservice/utilityservice
./mvnw spring-boot:run

# 3. Start Alert Service (Port 8083)
cd ../../Alertservice/Alertservice
./mvnw spring-boot:run

# 4. Start Complaint Service (Port 8084)
cd ../../ComplaintService/ComplaintService
./mvnw spring-boot:run

# 5. Start Payment Service (Port 8085)
cd ../../paymentservice/paymentservice
./mvnw spring-boot:run
```
*(On Windows command prompt, use `mvnw.cmd` instead of `./mvnw`)*

---

### 3️⃣ Running Frontend SPA Client
Open a terminal in the `FrontEnd2` directory:

```bash
# Navigate to the frontend directory
cd FrontEnd2

# Install required dependencies
npm install

# Start the local development server (runs on http://localhost:5173)
npm run dev
```

---

## 🔒 Security & JWT Verification
*   The system uses stateless JWT-based authentication.
*   Once a user successfully logs in through `auth-service`, a JWT is returned and stored in the browser's `localStorage` as `token`.
*   The frontend configures an Axios interceptor (`FrontEnd2/src/api/api.js`) that automatically attaches the token to the `Authorization` header (`Bearer <token>`) for all subsequent API requests.
*   Route security is strictly enforced on both the client (via `ProtectedRoute.jsx`) and the API gateways/backend endpoints.
