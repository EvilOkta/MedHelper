# Скрипт для исправления таблицы users (добавление DEFAULT для created_at и updated_at)

$DB_NAME = "medication_reminder"
$DB_USER = "postgres"
$DB_PASSWORD = "postgres"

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

Write-Host "Fixing users table defaults..."
$env:PGPASSWORD = $DB_PASSWORD
& $PSQL_CMD -U $DB_USER -d $DB_NAME -c "ALTER TABLE users ALTER COLUMN created_at SET DEFAULT NOW();"
& $PSQL_CMD -U $DB_USER -d $DB_NAME -c "ALTER TABLE users ALTER COLUMN updated_at SET DEFAULT NOW();"
Remove-Item Env:\PGPASSWORD

Write-Host "✅ Users table fixed!"
