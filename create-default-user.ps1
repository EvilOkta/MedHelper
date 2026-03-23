# Скрипт для создания тестового пользователя

$DB_NAME = "medication_reminder"
$DB_USER = "postgres"
$DB_PASSWORD = "postgres"  # Измените на ваш пароль
$DEFAULT_USER_ID = "00000000-0000-0000-0000-000000000001"

# Поиск psql
$possiblePaths = @(
    "C:\Program Files\PostgreSQL\18\bin\psql.exe",
    "C:\Program Files\PostgreSQL\17\bin\psql.exe",
    "C:\Program Files\PostgreSQL\16\bin\psql.exe",
    "C:\Program Files\PostgreSQL\15\bin\psql.exe"
)

$PSQL_CMD = "psql"
foreach ($path in $possiblePaths) {
    if (Test-Path $path) {
        $PSQL_CMD = $path
        break
    }
}

Write-Host "Creating default user..."
$env:PGPASSWORD = $DB_PASSWORD
& $PSQL_CMD -U $DB_USER -d $DB_NAME -c "INSERT INTO users (id, email, password_hash, created_at, updated_at) VALUES ('$DEFAULT_USER_ID', 'default@localhost', 'default-hash', NOW(), NOW()) ON CONFLICT (id) DO NOTHING;"
Remove-Item Env:\PGPASSWORD

Write-Host "✅ Default user created!"
