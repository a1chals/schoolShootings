# Multi-stage build for the full-stack app
FROM node:20-alpine AS base

# Install dependencies for better-sqlite3
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/

# Install dependencies
RUN npm ci
RUN cd server && npm ci
RUN cd client && npm ci

# Copy source code
COPY . .

# Build the application
RUN cd server && npm run build
RUN cd client && npm run build

# Production stage
FROM node:20-alpine AS production

# Install dependencies for better-sqlite3
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copy package files for production dependencies
COPY package*.json ./
COPY server/package*.json ./server/

# Install only production dependencies
RUN npm ci --only=production
RUN cd server && npm ci --only=production

# Copy built application
COPY --from=base /app/server/dist ./server/dist
COPY --from=base /app/client/dist ./client/dist
COPY --from=base /app/server/data ./server/data

# Create data directory
RUN mkdir -p /app/data

# Expose port
EXPOSE 3001

# Set environment
ENV NODE_ENV=production

# Start the server
CMD ["node", "server/dist/index.js"] 