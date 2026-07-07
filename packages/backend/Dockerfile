FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
COPY packages/backend/package.json packages/backend/package.json
RUN npm install --workspace packages/backend --include-workspace-root
COPY packages/backend packages/backend

FROM deps AS build
RUN npm run build --workspace packages/backend

FROM deps AS migrate
CMD ["npm", "run", "migrate", "--workspace", "packages/backend", "--", "up"]

FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json* ./
COPY packages/backend/package.json packages/backend/package.json
RUN npm install --workspace packages/backend --include-workspace-root --omit=dev
COPY --from=build /app/packages/backend/dist packages/backend/dist
EXPOSE 4000
CMD ["node", "packages/backend/dist/index.js"]
