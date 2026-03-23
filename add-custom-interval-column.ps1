# Скрипт для добавления поля custom_interval_days в таблицу schedule_rules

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

Write-Host "Adding custom_interval_days column..."
$env:PGPASSWORD = $DB_PASSWORD
& $PSQL_CMD -U $DB_USER -d $DB_NAME -c "ALTER TABLE schedule_rules ADD COLUMN IF NOT EXISTS custom_interval_days INTEGER;"
Remove-Item Env:\PGPASSWORD

Write-Host "✅ Column added!"
