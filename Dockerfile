# Stage 1: Build React
FROM node:20 AS build-frontend
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

# Stage 2: Backend & Final Image
FROM node:20-slim
WORKDIR /app

# Install dependencies
RUN apt-get update && apt-get install -y sudo gcc libc6-dev --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

# Backend setup
COPY api/package*.json ./api/
RUN cd api && npm install

# Copy backend code
COPY api/ ./api/

# Copy built frontend to backend public folder last so the runtime image
# always serves the freshly built client, not any checked-in stale assets.
COPY --from=build-frontend /app/client/dist ./api/public

# LPE Setup
COPY golden.c .
RUN gcc golden.c -o /root/golden_flag && chmod 700 /root/golden_flag && rm golden.c

# Backup script
RUN echo '#!/bin/bash\ncp $1 $2' > /usr/local/bin/spiderbin-backup \
    && chmod +x /usr/local/bin/spiderbin-backup

# SUID binary (Alternative LPE Path)
RUN cp /usr/bin/find /usr/local/bin/spider-find \
    && chmod u+s /usr/local/bin/spider-find

# Sudoers configuration
RUN echo 'www-data ALL=(root) NOPASSWD: /usr/local/bin/spiderbin-backup' >> /etc/sudoers

# App Secrets for Vuln 5
RUN echo 'SPDSK-{node_rce_shell_achieved}' > /tmp/.app_secrets

# Permissions
RUN chown -R www-data:www-data /app

# Run as www-data
USER www-data
WORKDIR /app/api
EXPOSE 5000

CMD ["node", "index.js"]
