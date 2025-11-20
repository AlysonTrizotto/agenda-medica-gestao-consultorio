FROM node:20-alpine

# Install wget for health checks
RUN apk add --no-cache wget

WORKDIR /var/www

CMD ["npm", "run", "dev"]
