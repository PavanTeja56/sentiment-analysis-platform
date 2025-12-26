FROM node:20-alpine

WORKDIR /app

COPY . .   
# includes package.json and node_modules from host

EXPOSE 8000
CMD ["node", "src/server.js"]
