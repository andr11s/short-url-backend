FROM node:22-alpine3.20 AS base

ENV DIR=/app
WORKDIR $DIR

FROM base AS dev

ENV NODE_ENV=development
ENV CI=true

# Install build dependencies for native modules
RUN apk update && apk add --no-cache python3 make g++

COPY package.json package-lock.json* ./

RUN npm install

COPY tsconfig.json ./
COPY index.ts ./
COPY config/ config/
COPY controllers/ controllers/
COPY db/ db/
COPY middleware/ middleware/
COPY repositories/ repositories/
COPY routes/ routes/
COPY services/ services/
COPY types/ types/

EXPOSE 3003
CMD ["npm", "run", "dev"]

FROM base AS build

ENV CI=true

# Install build dependencies for native modules (python3, make, g++ for node-gyp)
RUN apk update && apk add --no-cache \
    dumb-init=1.2.5-r3 \
    python3 \
    make \
    g++

COPY package.json package-lock.json* ./

# Install all dependencies (including devDependencies for build)
# Native modules like utf-8-validate need python3 and build tools
RUN npm install && npm cache clean --force

COPY tsconfig.json ./
COPY index.ts ./
COPY config/ config/
COPY controllers/ controllers/
COPY db/ db/
COPY middleware/ middleware/
COPY repositories/ repositories/
COPY routes/ routes/
COPY services/ services/
COPY types/ types/

# Build and prune with NODE_ENV=production
ENV NODE_ENV=production
RUN npm run build && \
    npm prune --production

# Remove build dependencies to reduce image size (they're not needed in production stage)
RUN apk del python3 make g++

FROM base AS production

ENV NODE_ENV=production
ENV USER=node

COPY --from=build /usr/bin/dumb-init /usr/bin/dumb-init
COPY --from=build $DIR/package.json .
COPY --from=build $DIR/node_modules node_modules
COPY --from=build $DIR/dist dist

USER $USER
EXPOSE 3003
CMD ["dumb-init", "npm", "start"]