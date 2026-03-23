# Скрипт для добавления полей custom_intake_days и custom_break_days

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

Write-Host "Adding custom interval columns..."
$env:PGPASSWORD = $DB_PASSWORD
& $PSQL_CMD -U $DB_USER -d $DB_NAME -c "ALTER TABLE schedule_rules ADD COLUMN IF NOT EXISTS custom_intake_days INTEGER;"
& $PSQL_CMD -U $DB_USER -d $DB_NAME -c "ALTER TABLE schedule_rules ADD COLUMN IF NOT EXISTS custom_break_days INTEGER;"
Remove-Item Env:\PGPASSWORD

Write-Host "✅ Columns added!"
