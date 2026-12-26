FROM node:22-bookworm-slim
WORKDIR /workspace
COPY package*.json ./
COPY backend/package.json backend/
RUN if [ -f package-lock.json ]; then npm ci -w backend; else npm install -w backend; fi
COPY backend/src backend/src
COPY backend/test backend/test
COPY backend/tsconfig.json backend/
WORKDIR /workspace/backend
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
