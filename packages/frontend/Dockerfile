FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json* ./
COPY packages/frontend/package.json packages/frontend/package.json
RUN npm install --workspace packages/frontend --include-workspace-root
COPY packages/frontend packages/frontend
RUN npm run build --workspace packages/frontend

FROM nginx:1.27-alpine AS runtime
COPY --from=build /app/packages/frontend/dist /usr/share/nginx/html
COPY packages/frontend/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
