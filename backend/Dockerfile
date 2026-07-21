FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# uploads dir needs to persist - mount as volume in compose
RUN mkdir -p uploads

EXPOSE 5000

CMD ["node", "src/index.js"]