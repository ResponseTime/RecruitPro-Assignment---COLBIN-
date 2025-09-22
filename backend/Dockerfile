FROM node:21

WORKDIR /usr/app

COPY package.json ./
RUN npm install -g pnpm && pnpm install
RUN pnpm add @types/bcrypt

COPY . .

RUN curl -o wait-for-it.sh https://raw.githubusercontent.com/vishnubob/wait-for-it/master/wait-for-it.sh \
    && chmod +x wait-for-it.sh

EXPOSE 3000

CMD ["./wait-for-it.sh", "db:5432", "--", "npx", "ts-node", "./src/index.ts"]
