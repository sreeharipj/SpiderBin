# Architecture: SpiderBin Enterprise v2.4.1

## 🎯 System Overview
SpiderBin Enterprise is a vulnerable-by-design "Pastebin" clone built using an **Express (Node.js)** backend and a **React (Vite)** frontend. It uses **SQLite** for persistence and is designed to demonstrate a chain of critical web vulnerabilities.

## 🏗️ Technical Stack
- **Frontend**: React 19, Vite, Axios (served statically by the backend).
- **Backend**: Express 4, Node.js, `jsonwebtoken` for auth, `sqlite3` for data.
- **Environment**: Containerized via Docker with a `tmpfs` backed database for statelessness.

## 🛡️ Security Architecture (Audit Context)

### 1. Authentication & Trust Boundaries
- **Mechanism**: JWT-based authentication.
- **Trust Boundary**: The `authMiddleware` function in `api/index.js`.
- **Critical Vulnerability**: The middleware trusts tokens with `{"alg": "none"}`, allowing full authentication bypass and identity forgery.

### 2. Attack Surface (Exposed Endpoints)
- **Public**: `POST /api/auth/login` (Authentication entry).
- **Authenticated**: 
    - `POST /api/pastes` (Create content).
    - `GET /api/pastes/:id` (**IDOR**: Missing ownership validation).
    - `POST /api/users/profile` (**Mass Assignment**: Direct `Object.assign` to user record).
- **Admin-Only**:
    - `GET /api/admin/import` (**SSRF**: Parameter pollution bypass on 127.0.0.1 check).
    - `POST /api/admin/render` (**RCE**: Unsafe `eval()` of base64 encoded user input).

### 3. Data Flow & Sinks
- **Input Sinks**: `req.body` and `req.query` are frequently processed without sufficient sanitization.
- **Execution Sinks**: 
    - `eval()` in `/api/admin/render` (Primary RCE vector).
    - `axios.get()` in `/api/admin/import` (Primary SSRF vector).
- **Storage Sinks**: SQLite queries use parameterized inputs for ID lookups but the `profile` update uses dangerous mass-assignment logic.

### 4. Alternative Exploit Paths
- **Path A: Information Leak**: `/api/debug/config` leaks environment variables and internal hints via custom headers.
- **Path B: Path Traversal**: `/api/files/download` allows reading any file in the `data` directory, and can be escaped with `../`.
- **Path C: Command Injection**: `/api/pastes/:id/stats` allows OS command execution via the `format` parameter.
- **Path D: SUID Binary**: `/usr/local/bin/spider-find` has the SUID bit set, allowing for root-level command execution.

### 5. Privilege Escalation Path (LPE)
- **User -> Admin**: Achieved via Mass Assignment on the profile endpoint.
- **Admin -> Root (Path 1)**: Achieved via RCE combined with a misconfigured `sudo` rule for `/usr/local/bin/spiderbin-backup`.
- **Admin -> Root (Path 2)**: Achieved via the SUID `/usr/local/bin/spider-find` binary (e.g., `-exec /root/golden_flag sp1d3r_0m3ga \;`).

## 🛠️ Design Principles
- **Vulnerable by Design**: Intentionally lacks robust input validation and signature verification.
- **Stateless Operation**: Transient database allows for rapid reset during CTF gameplay.
- **Monolithic Deployment**: Simplifies exploitation by binding internal services to `localhost`.
