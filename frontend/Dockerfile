FROM node:22-bookworm-slim
WORKDIR /workspace
ENV NEXT_TELEMETRY_DISABLED=1
COPY package*.json ./
COPY frontend/package.json frontend/
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
COPY frontend frontend
EXPOSE 3000
CMD ["npm", "run", "dev"]
