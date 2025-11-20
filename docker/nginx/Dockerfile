FROM nginx:alpine

# Install curl for health checks
RUN apk add --no-cache curl

# Copy Nginx configuration
COPY docker/nginx/default.conf /etc/nginx/conf.d/default.conf

# Create symlink for storage
RUN mkdir -p /var/www/storage/app/public

EXPOSE 80 443

CMD ["nginx", "-g", "daemon off;"]
