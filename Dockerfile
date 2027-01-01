FROM node:24-bookworm AS ui
WORKDIR /src/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend ./
RUN npm run build
FROM php:8.3-apache
RUN apt-get update && apt-get install -y unzip libonig-dev libzip-dev libxml2-dev && docker-php-ext-install pdo_mysql mbstring zip dom && a2enmod rewrite && sed -ri 's!/var/www/html!/var/www/html/public!g' /etc/apache2/sites-available/000-default.conf && echo '<Directory /var/www/html/public>\nAllowOverride All\nRequire all granted\n</Directory>' >> /etc/apache2/apache2.conf
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /var/www/html
COPY backend ./
RUN composer install --no-dev --optimize-autoloader --no-interaction && chown -R www-data:www-data storage bootstrap/cache
COPY --from=ui /src/backend/public/ui public/ui
CMD ["apache2-foreground"]