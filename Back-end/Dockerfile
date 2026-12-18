# 1. اختيار صورة PHP مع Apache
FROM php:8.2-apache

# 2. تثبيت الحزم والمتطلبات الأساسية للنظام
RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    zip \
    unzip \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# 3. تثبيت إضافات PHP الضرورية لعمل Laravel
RUN docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd

# 4. تثبيت أداة إدارة الحزم Composer داخل الحاوية
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# 5. تحديد مجلد العمل داخل الحاوية
WORKDIR /var/www/html

# 6. توجيه Apache إلى مجلد public الخاص بـ Laravel
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
    && sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf

# 7. تفعيل خاصية mod_rewrite
RUN a2enmod rewrite

# 8. نسخ ملفات المشروع إلى داخل الحاوية
COPY . .

# 9. تثبيت مكتبات Laravel للإنتاج وتوليد autoloader
RUN composer install --no-dev --optimize-autoloader --no-interaction --prefer-dist

# 10. منح الصلاحيات اللازمة لمجلدات التخزين والكاش
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache \
    && chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

# 11. إعداد نقطة الدخول وتشغيل Apache
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/entrypoint.sh && chmod +x /usr/local/bin/entrypoint.sh

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
CMD ["apache2-foreground"]
