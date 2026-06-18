FROM php:8.4-fpm-alpine

ARG UID=1000
ARG GID=1000

RUN addgroup -g ${GID} --system appuser && \
    adduser -u ${UID} --system --disabled-password --ingroup appuser appuser

RUN apk add --no-cache \
    bash \
    curl-dev \
    libpng-dev \
    libjpeg-turbo-dev \
    libwebp-dev \
    freetype-dev \
    icu-dev \
    oniguruma-dev \
    libxml2-dev \
    libzip-dev \
    libpq-dev \
    linux-headers \
    autoconf \
    g++ \
    make \
    git \
    unzip

RUN docker-php-ext-configure gd && \
    docker-php-ext-install -j$(nproc) \
    pdo_mysql \
    pdo_pgsql \
    mbstring \
    exif \
    pcntl \
    bcmath \
    gd \
    intl \
    curl \
    zip \
    opcache \
    fileinfo

RUN pecl install redis && docker-php-ext-enable redis

RUN cp /usr/local/etc/php/php.ini-production /usr/local/etc/php/php.ini && \
    sed -i 's/upload_max_filesize = 2M/upload_max_filesize = 64M/' /usr/local/etc/php/php.ini && \
    sed -i 's/post_max_size = 8M/post_max_size = 64M/' /usr/local/etc/php/php.ini && \
    sed -i 's/memory_limit = 128M/memory_limit = 256M/' /usr/local/etc/php/php.ini

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

RUN apk add --no-cache libstdc++ && \
    NODE_VERSION=$(curl -fsSL https://unofficial-builds.nodejs.org/download/release/index.tab | awk '/^v24\./ {print $1; exit}') && \
    curl -fsSL "https://unofficial-builds.nodejs.org/download/release/${NODE_VERSION}/node-${NODE_VERSION}-linux-x64-musl.tar.xz" -o /tmp/node.tar.xz && \
    tar -xJf /tmp/node.tar.xz -C /usr/local --strip-components=1 && \
    rm /tmp/node.tar.xz && \
    node -v && npm -v

RUN mkdir -p /var/www/html && chown -R appuser:appuser /var/www/html

USER appuser

WORKDIR /var/www/html
