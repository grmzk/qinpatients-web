FROM node:26-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . ./
ARG APP_VERSION
ENV APP_VERSION=$APP_VERSION
RUN npm run build
CMD cp -r build result_build
