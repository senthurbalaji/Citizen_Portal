# 💻 CityZen — React Frontend Client

This is the client-side SPA (Single Page Application) for the **CityZen** portal, built using **React 19** and **Vite** (leveraging the high-performance **Rolldown** bundler).

It features a responsive, modern design conforming to GovTech aesthetic guidelines, employing custom CSS, Bootstrap 5, dynamic Framer Motion animations, and Recharts analytics.

---

## 📂 Directory Structure

The frontend code is structured logically to separate layouts, states, and components according to authenticated roles:

```text
FrontEnd2/
├── public/                 # Static assets (logos, images, manifest)
├── src/
│   ├── Admin/              # Admin Workspace
│   │   ├── Alerts/         # News and alert publishing dashboards
│   │   ├── ComplaintControl/# Complaint assignment and routing tools
│   │   ├── Dashboard/      # Admin Analytics and charts
│   │   ├── Department/     # Departmental scheduling & emergency consoles
│   │   ├── Layout/         # Admin Layout (Sidebar, Topbar)
│   │   ├── Profile/        # Admin Profile management
│   │   └── UserManagement/ # Citizen & Staff lifecycle management
│   │
│   ├── Citizen/            # Citizen Workspace
│   │   ├── Alerts/         # Emergency and system notifications view
│   │   ├── Complaints/     # Complaint filing and history track page
│   │   ├── Dashboard/      # Citizen overview panel
│   │   ├── Layout/         # Citizen navigation shell
│   │   ├── Profile/        # Profile edit pages
│   │   └── Services/       # Utility booking system pages
│   │
│   ├── Staff/              # Municipal Staff Workspace
│   │   ├── Complaints/     # Claimed and pending complaints workarea
│   │   ├── Dashboard/      # Staff performance & stats dashboard
│   │   ├── History/        # Record of completed jobs & resolved issues
│   │   ├── Layout/         # Staff dashboard sidebar and shell
│   │   ├── Profile/        # Staff contact management
│   │   ├── Schedule/       # Tasks list and calendar view
│   │   └── Utility/        # Assigned utility booking resolution area
│   │
│   ├── Components/         # Shared global UI components (ProtectedRoute, GlobalToast)
│   ├── Pages/              # Public facing pages (Welcome, Login, Register, Policies)
│   ├── api/                # API Client (Axios instances for each microservice)
│   ├── assets/             # Images and design resources
│   ├── context/            # React Contexts (ComplaintContext)
│   ├── lib/                # Utility helpers & styling tools
│   ├── utils/              # General helper scripts
│   ├── App.jsx             # React router and route configurations
│   ├── index.css           # Global custom stylesheet
│   └── main.jsx            # React application mount point
└── package.json            # Configuration and project dependencies
```

---

## 🔌 API Client Architecture

All network communication with the backend microservices is centralized in `src/api/api.js`.
Instead of a single endpoint, the client exposes specialized Axios instances mapped directly to the appropriate ports of the Spring Boot backend service mesh:

*   **`authApi`** (Port `8081`) — Authentication and Profile endpoints.
*   **`utilityApi`** (Port `8082`) — Utility categories, booking, and booking assignments.
*   **`alertApi`** (Port `8083`) — System news and emergency alerts broadcasts.
*   **`complaintApi`** (Port `8084`) — Complaint filing, listing, assignment, and action status updates.
*   **`paymentApi`** (Port `8085`) — Transaction verification and billing logs.

An **Axios Interceptor** automatically hooks into every outgoing request to verify if a valid authentication token resides in `localStorage`. If found, it appends the token into the headers:
```javascript
config.headers.Authorization = `Bearer ${token}`;
```

---

## 🔒 Client-Side Route Security

State-based client route protection is implemented via the `ProtectedRoute.jsx` component.
Routes are guarded based on role array validation:

```jsx
<Route element={<ProtectedRoute allowedRoles={['admin']} />}>
  <Route path="/admin" element={<AdminLayout />}>
    <Route path="dashboard" element={<AdminDashboard />} />
    ...
  </Route>
</Route>
```

If a user tries to access a route that doesn't match their role (e.g., a citizen trying to access `/admin/dashboard`), they are automatically redirected to the `/login` screen or their appropriate workspace.

---

## ⚡ Development & Scripts

### Run Development Server
```bash
npm install
npm run dev
```
Starts the dev server at `http://localhost:5173`.

### Build for Production
```bash
npm run build
```
Generates production-ready, optimized bundle outputs in the `dist/` directory.

### Code Linting
```bash
npm run lint
```
Lints files using ESLint rules defined in `eslint.config.js`.

---

> [!NOTE]  
> For full system database setup and microservices execution guides, refer to the [Root README.md](../README.md) in the main project directory.
