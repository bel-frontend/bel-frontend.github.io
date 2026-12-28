FROM node:20

WORKDIR /app

# Пакеты — асобным слоем да кода: пакуль package*.json не змяніліся, Docker бярэ іх з кэша
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 3000

# next напрамую, а не праз npm: так ён атрымлівае сігнал спынення і завяршаецца адразу
CMD ["node_modules/.bin/next", "start"]
