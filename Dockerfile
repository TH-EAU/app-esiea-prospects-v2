# Build Stage
FROM node:22-alpine AS build

ARG CI_JOB_TOKEN
ENV CI_JOB_TOKEN_ENV=$CI_JOB_TOKEN
ENV GIT_SSH_COMMAND="ssh -o StrictHostKeyChecking=accept-new"

WORKDIR /app

COPY . .

RUN apk add git openssh


RUN corepack enable
RUN corepack prepare pnpm@latest-8 --activate


RUN pnpm install --verbose
RUN pnpm build

# Production Stage
FROM nginx:stable-alpine AS production

# Copy Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy build artifacts from the build stage
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8083
CMD ["nginx", "-g", "daemon off;"]
