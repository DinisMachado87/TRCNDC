FROM node:22-alpine
WORKDIR /app

COPY package*.json ./

# `npm ci`, not `npm install`. `ci` installs exactly what `package-lock.json` says, deletes `node_modules` first, and *fails* if the lockfile disagrees with `package.json`.
RUN npm ci

COPY . .
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

