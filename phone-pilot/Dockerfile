FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY --chown=node:node agent.mjs live.mjs mail.mjs report.mjs server.mjs store.mjs ./
RUN install -d -o node -g node -m 700 /data
USER node
ENV HOST=0.0.0.0 PORT=3080 PILOT_DB_PATH=/data/pilot.sqlite
EXPOSE 3080
CMD ["node", "server.mjs"]
