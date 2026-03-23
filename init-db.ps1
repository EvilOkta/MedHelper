# Script for initializing PostgreSQL database for Medication Reminder App (PowerShell)

$DB_NAME = "medication_reminder"
$DB_USER = "postgres"
$SCHEMA_FILE = ".\database\schema.sql"

# Поиск psql в стандартных путях установки
$possiblePaths = @(
    "C:\Program Files\PostgreSQL\18\bin\psql.exe",
    "C:\Program Files\PostgreSQL\17\bin\psql.exe",
    "C:\Program Files\PostgreSQL\16\bin\psql.exe",
    "C:\Program Files\PostgreSQL\15\bin\psql.exe",
    "C:\Program Files\PostgreSQL\14\bin\psql.exe",
    "C:\Program Files (x86)\PostgreSQL\18\bin\psql.exe",
    "C:\Program Files (x86)\PostgreSQL\17\bin\psql.exe",
    "C:\Program Files (x86)\PostgreSQL\16\bin\psql.exe",
    "C:\Program Files (x86)\PostgreSQL\15\bin\psql.exe",
    "C:\Program Files (x86)\PostgreSQL\14\bin\psql.exe"
)

$PSQL_CMD = "psql"

foreach ($path in $possiblePaths) {
    if (Test-Path $path) {
        $PSQL_CMD = $path
        Write-Host "✅ PostgreSQL found: $PSQL_CMD"
        break
    }
}

Write-Host "🚀 Initializing database for Medication Reminder App..."

# Проверка доступности psql
try {
    $null = & $PSQL_CMD --version 2>&1
} catch {
    Write-Host "❌ ОШИБКА: psql не найден!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Возможные решения:" -ForegroundColor Yellow
    Write-Host "1. Убедитесь, что PostgreSQL установлен"
    Write-Host "2. Добавьте PostgreSQL в PATH:"
    Write-Host "   - C:\Program Files\PostgreSQL\15\bin"
    Write-Host "   - C:\Program Files\PostgreSQL\16\bin"
    Write-Host "3. Или отредактируйте этот скрипт, указав полный путь к psql.exe"
    Write-Host ""
    exit 1
}

# Check if database exists
$exists = & $PSQL_CMD -U $DB_USER -t -c "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" 2>&1 | Select-String -Pattern "1"

if ($exists) {
    Write-Host "ℹ️ Database '$DB_NAME' already exists"
} else {
    Write-Host "Creating database '$DB_NAME'..."
    & $PSQL_CMD -U $DB_USER -c "CREATE DATABASE $DB_NAME"
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to create database. Check PostgreSQL connection." -ForegroundColor Red
        exit 1
    }
}

Write-Host "Running schema..."
& $PSQL_CMD -U $DB_USER -d $DB_NAME -f $SCHEMA_FILE
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to run schema. Check PostgreSQL connection and permissions." -ForegroundColor Red
    exit 1
}

Write-Host "✅ Database initialized successfully!"
Write-Host "📍 Database: $DB_NAME"
Write-Host "📍 User: $DB_USER"
