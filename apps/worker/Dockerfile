FROM node:22-alpine
WORKDIR /app
COPY . .
RUN npm i -g pnpm && pnpm install --frozen-lockfile=false
CMD ["pnpm","--filter","@testdeco/worker","dev"]
