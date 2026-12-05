#!/bin/bash

# Конфигурация
PROJECT_DIR="/var/www/save-client"
BACKUP_DIR="/var/backups/save-client"
DATE=$(date +"%Y-%m-%d_%H-%M-%S")
BACKUP_NAME="backup_${DATE}.tar.gz"

# Создаем директорию бэкапов, если её нет
mkdir -p "$BACKUP_DIR"

echo "📦 Создание резервной копии Save Client..."

# Архивируем продакшн-каталог (статика + server.js + package.json)
tar -czf "$BACKUP_DIR/$BACKUP_NAME" \
  -C "$(dirname "$PROJECT_DIR")" \
  "$(basename "$PROJECT_DIR")" \
  2>/dev/null

if [ $? -eq 0 ]; then
    echo "✅ Бэкап успешно создан: $BACKUP_DIR/$BACKUP_NAME"
else
    echo "❌ Ошибка при создании архива!"
    exit 1
fi

# Удаляем бэкапы старше 14 дней
find "$BACKUP_DIR" -name "backup_*.tar.gz" -mtime +14 -delete
echo "🧹 Старые бэкапы очищены (хранение: 14 дней)."
