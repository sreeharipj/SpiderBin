# 🕷️ SpiderBin Enterprise v2.4.1 - Penetration Test Task

**Target:** `http://<target-ip>:5000`  
**Classification:** Internal Enterprise Paste Management System  
**Version:** v2.4.1 (Stable Build)

## 📝 Mission Briefing
Welcome to the SpiderBin Enterprise infrastructure. We have been hired to perform a "white-box" penetration test on our internal pastebin service. While most of the system has been hardened, we suspect several critical vulnerabilities remain in the new v2.4.1 update.

Your objective is to escalate from a standard user to a system administrator, gain remote code execution on the server, and eventually achieve root-level access to retrieve the **Golden Flag**.

## 🔑 Initial Credentials
We have secured access to a low-privileged account for your initial reconnaissance:
*   **Username:** `reader`
*   **Password:** `Welcome1`

## 🚩 Your Goals
There are **5 Flags** hidden throughout the system. *Note: The Spider's Web is complex. There are multiple, distinct vulnerability paths to achieve these goals. Be creative.*
1.  **Flag 1:** Secure sensitive information leaked by the administrator.
2.  **Flag 2:** Escalate your account privileges to the 'admin' role.
3.  **Flag 3:** Access a hidden internal health-check service bound only to localhost.
4.  **Flag 4:** Achieve Remote Code Execution (RCE) and read the application's hidden secrets.
5.  **Flag 5 (The Golden Flag):** Pivot from the application user to the `root` user and execute the final flag binary.

## 📜 Rules of Engagement
*   Do not perform DoS attacks on the infrastructure.
*   The database is stateless and will reset on every container restart.
*   Tools like `curl`, `Postman`, `Burp Suite`, and `jq` are highly recommended.

*Good luck, Operative. The web is waiting.*
