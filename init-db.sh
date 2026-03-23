#!/bin/bash

# Script for initializing PostgreSQL database for Medication Reminder App

DB_NAME="medication_reminder"
DB_USER="postgres"
SCHEMA_FILE="./database/schema.sql"

echo "🚀 Initializing database for Medication Reminder App..."

# Create database if not exists
echo "Creating database '$DB_NAME'..."
psql -U $DB_USER -tc "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" | grep -q 1 || \
psql -U $DB_USER -c "CREATE DATABASE $DB_NAME"

# Run schema
echo "Running schema..."
psql -U $DB_USER -d $DB_NAME -f $SCHEMA_FILE

echo "✅ Database initialized successfully!"
echo "📍 Database: $DB_NAME"
echo "📍 User: $DB_USER"
