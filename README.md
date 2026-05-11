# 🕷️ SpiderBin Enterprise v2.4.1 (CTF Challenge)

Welcome to the **SpiderBin Enterprise** Capture The Flag (CTF) challenge. This repository contains a "vulnerable-by-design" web application intended for penetration testing practice.

## 🎯 Project Overview
SpiderBin is an internal paste management system. It has been intentionally riddled with a complex chain of vulnerabilities, ranging from authentication bypass to root-level Remote Code Execution (RCE). 

The challenge is designed to be non-linear. There are **multiple alternative paths** to compromise the system, rewarding creative and observant attackers.

## 🏗️ Tech Stack
- **Frontend**: React.js (Vite)
- **Backend**: Node.js & Express.js
- **Database**: SQLite (stateless, stored in a Docker `tmpfs`)
- **Infrastructure**: Fully containerized using Docker and Docker Compose.

## 🚀 How to Run Locally

The entire challenge environment is containerized for easy deployment. The database is stored in memory (`tmpfs`), so simply restarting the container will reset the challenge to its initial state.

### Prerequisites
- Docker and Docker Compose installed.

### Start the Challenge
1. Clone this repository.
2. Navigate to the project root.
3. Build and start the container:
   ```bash
   docker-compose up --build
   ```
4. The application will be accessible at: **`http://localhost:5000`**

## 📚 Documentation
For students and instructors, the following documents are available in this repository:
- `challenge.md`: The mission briefing and starting point for players.
- `hints.md`: A structured list of 30 Socratic hints to guide stuck players.
- `architecture.md`: A complete security audit map (contains spoilers).
- `solution.md`: The definitive walkthrough of all primary and alternative exploit paths (contains spoilers).

## 🧪 Verification
The vulnerabilities are programmatically verified. If you wish to run the exploit test suites:
```bash
cd api
npm install
npm test
```

*Good luck, Operative. The web is waiting.*
