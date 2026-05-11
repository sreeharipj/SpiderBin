# 🕵️ SpiderBin Enterprise v2.4.1 - Official Hints

These hints are designed to guide you through the "Spider's Web." They start subtle and become more technical. The core challenge can be fully unraveled by **Hint 20**. Hints 21-30 are for those seeking deep architectural mastery or stuck in the environment.

---

### Phase 1: Breaking the Seal (Authentication)
1.  **Hint 1**: Sometimes the safest-looking locks are actually just for show. Have you looked at the "SpiderBin Enterprise" version footer?
2.  **Hint 2**: If you don't have an invite, maybe you can pretend to be the host. What does the server think of your identity?
3.  **Hint 3**: JWTs are like driver's licenses. But what happens if the DMV stops checking the signature?
4.  **Hint 4**: "None" is a powerful number. Or rather, a powerful algorithm.
5.  **Hint 5**: Use a tool like [jwt.io](https://jwt.io) or `base64` to inspect your token. Is there a way to tell the server to trust you without a secret?
6.  **Hint 6**: The server's memory is short. If you forge a token for User ID 1, you might find something the administrator left behind.

### Phase 2: Seeing the Unseen (IDOR & Secrets)
7.  **Hint 7**: Privacy is an illusion if the ID is predictable.
8.  **Hint 8**: If you list all pastes as an "admin," you might see IDs that didn't appear before.
9.  **Hint 10**: Check the content of the admin's private paste. It's not just a flag; it's a blueprint for the next level.

### Phase 3: The Social Ladder (Mass Assignment)
11.  **Hint 11**: Your profile bio is a place for self-expression. But what if you could express your *role* in the company?
12.  **Hint 12**: Developers often use shortcuts like `Object.assign`. They trust that you only send what the form shows.
13.  **Hint 13**: What would happen if you sent a JSON key that the UI doesn't provide? Try "intercepting" the request.
14.  **Hint 14**: If you successfully become an "admin," the server might congratulate you with something starting with `SPDSK-`.

### Phase 4: Reaching Out (SSRF)
15.  **Hint 15**: The "Import" tool is useful, but it's afraid of `127.0.0.1`.
16.  **Hint 16**: When a developer checks a variable, do they check if it's a string... or an array?
17.  **Hint 17**: HTTP Parameter Pollution is like a stutter that the server hears differently than the validator. `?url=A&url=B`.
18.  **Hint 18**: The internal health service is shy. It only talks to itself on the loopback address.

### Phase 5: The Master Key (RCE)
19.  **Hint 19**: The "Theme Engine" is very flexible—perhaps too flexible. It expects base64 encoded "logic."
20. Hint 20: `eval()` is often called "Evil" for a reason. If you can execute Node.js code, you can talk to the underlying OS using `child_process`. **(Goal reached: System shell access achieved).**

---

### Phase 6: Deep Mastery & Alternative Routes
21.  **Hint 21**: If the front door (JWT) is locked, check the back window. Did the developer leave a "Debug" mode active?
22.  **Hint 22**: Custom headers like `X-Spider-Debug` might reveal more than they should.
23.  **Hint 23**: Path Traversal is a classic. If you can download files, can you reach the application's own database?
24.  **Hint 24**: `..` is a powerful navigator. Try exploring the file system via the `/api/files/download` endpoint.
25.  **Hint 25**: Command Injection isn't just for RCE. It can be used to peek at secrets in `/tmp` without full code execution.
26.  **Hint 26**: The "Stats" feature seems to be running a shell command. Can you break out of the string?
27.  **Hint 27**: Semicolons (`;`) are often used to chain commands in Linux. What happens if you append one to your "format"?
28.  **Hint 28**: Privilege escalation doesn't always need `sudo`. Have you looked for SUID binaries?
29.  **Hint 29**: `spider-find` looks suspiciously like a standard tool with a non-standard bit set.
30.  **Hint 30**: If you have a SUID binary, you can use its own built-in features (like `-exec`) to run anything as root.

