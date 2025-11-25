FROM node:20-alpine

WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./

# Install all dependencies (including dev dependencies for tests)
RUN npm install

# Copy all config files
COPY tsconfig*.json ./
COPY jest.config.js ./

# Copy all source code
COPY src ./src
COPY tests ./tests

# Build TypeScript (only builds src, not tests)
RUN npm run build

# Expose port
EXPOSE 8080

# Start the server
CMD ["npm", "start"]
