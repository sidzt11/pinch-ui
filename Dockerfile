# Stage 1: Build the React SPA frontend
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install dependencies cleanly
RUN npm ci

# Copy source code
COPY . .

# Accept build-time environment variables for Vite
ARG VITE_API_URL="http://localhost:8080"
ARG VITE_DEFAULT_EXEC_MODE="api"
ARG VITE_GOOGLE_CLIENT_ID=""

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_DEFAULT_EXEC_MODE=$VITE_DEFAULT_EXEC_MODE
ENV VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID

# Build production bundle
RUN npm run build

# Stage 2: Serve via lightweight Nginx container
FROM nginx:alpine

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built static assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose port 7860 (and 80)
EXPOSE 7860
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
