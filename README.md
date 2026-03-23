# 💊 Medication Reminder App

Приложение для напоминания о приеме лекарственных препаратов.

## 📋 Описание

Приложение помогает пользователю соблюдать график приема таблеток, учитывая время, очередность и привязку к приемам пищи.

### Ключевые возможности

- ✅ Управление списком препаратов
- ✅ Гибкое планирование приема (ежедневно, по дням недели, один раз)
- ✅ Три варианта просмотра расписания (День / Неделя / Диаграмма Ганта)
- ✅ Drag-and-Drop сдвиг курса на диаграмме Ганта
- ✅ Система статусов (Ожидание / Активно / Выполнено / Пропущено)
- ✅ Поддержка дат в прошлом

## 🛠 Технологический стек

| Компонент | Технология |
|-----------|------------|
| Frontend | React (Vite) |
| State Management | React Context API + Hooks |
| Backend | Node.js (Express) |
| Database | PostgreSQL |
| ORM | Sequelize |
| API | REST |

## 📁 Структура проекта

```
medication-reminder-app/
├── frontend/                 # React приложение
│   ├── src/
│   │   ├── components/      # UI компоненты
│   │   ├── pages/           # Страницы
│   │   ├── context/         # Context провайдеры
│   │   ├── api/             # API клиент
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/                  # Express сервер
│   ├── src/
│   │   ├── models/          # Sequelize модели
│   │   ├── routes/          # API маршруты
│   │   ├── config/          # Конфигурация
│   │   └── server.js
│   ├── package.json
│   └── .env
│
└── database/
    └── schema.sql           # SQL схема БД
```

## 🚀 Быстрый старт

### Предварительные требования

- Node.js >= 18
- PostgreSQL >= 14
- npm

### 1. Установка зависимостей

Откройте терминал в корневой папке проекта и выполните:

```bash
npm install
```

### 2. Настройка PostgreSQL

```bash
# Создайте базу данных и схему
npm run init:db
```

**Или вручную:**

```bash
psql -U postgres
CREATE DATABASE medication_reminder;
\q

# Или выполните SQL скрипт
psql -U postgres -d medication_reminder -f database/schema.sql
```

### 3. Запуск приложения

**Вариант A: Одной командой (рекомендуется)**

```bash
npm run dev
```

**Вариант B: В разных терминалах**

Терминал 1 (Backend):
```bash
cd backend
npm run dev
```

Терминал 2 (Frontend):
```bash
cd frontend
npm run dev
```

**Адреса:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

## 📡 API Endpoints

### Препараты (Medications)

| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/medications` | Получить список препаратов |
| GET | `/api/medications/:id` | Получить препарат по ID |
| POST | `/api/medications` | Создать препарат |
| PUT | `/api/medications/:id` | Обновить препарат |
| DELETE | `/api/medications/:id` | Удалить препарат |

### Правила расписания (Schedule Rules)

| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/schedule-rules` | Получить список правил |
| GET | `/api/schedule-rules/:id` | Получить правило по ID |
| POST | `/api/schedule-rules` | Создать правило |
| PUT | `/api/schedule-rules/:id` | Обновить правило |
| DELETE | `/api/schedule-rules/:id` | Удалить правило |

### Журналы приема (Medication Logs)

| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/medication-logs` | Получить журналы (с фильтрацией по датам) |
| GET | `/api/medication-logs/:id` | Получить запись журнала |
| POST | `/api/medication-logs` | Создать запись журнала |
| PUT | `/api/medication-logs/:id` | Обновить запись (отметить прием) |
| DELETE | `/api/medication-logs/:id` | Удалить запись |

## 📊 Схема базы данных

```
users
├── id (UUID, PK)
├── email (VARCHAR)
├── password_hash (VARCHAR)
└── timestamps

medications
├── id (UUID, PK)
├── user_id (FK → users)
├── name (VARCHAR)
├── dosage (VARCHAR)
├── comment (TEXT)
├── is_active (BOOLEAN)
└── timestamps

schedule_rules
├── id (UUID, PK)
├── user_id (FK → users)
├── medication_id (FK → medications)
├── time (TIME)
├── frequency_type (daily/weekly/once)
├── days_of_week (INTEGER[])
├── start_date (DATE)
├── end_date (DATE)
├── duration_days (INTEGER)
├── food_relation (before/after/during/none)
├── is_active (BOOLEAN)
└── timestamps

medication_logs
├── id (UUID, PK)
├── user_id (FK → users)
├── rule_id (FK → schedule_rules)
├── medication_id (FK → medications)
├── scheduled_at (TIMESTAMP)
├── status (pending/completed/skipped/missed)
├── completed_at (TIMESTAMP)
├── note (TEXT)
└── timestamps

notifications
├── id (UUID, PK)
├── user_id (FK → users)
├── log_id (FK → medication_logs)
├── scheduled_at (TIMESTAMP)
├── sent_at (TIMESTAMP)
├── status (pending/sent/failed/acknowledged)
├── channel (VARCHAR)
├── message (TEXT)
├── retry_count (INTEGER)
└── timestamps
```

## 🎯 Планы разработки

- [ ] Реализация системы уведомлений (Web Push / Email)
- [ ] Аутентификация и авторизация пользователей
- [ ] Экспорт/импорт данных
- [ ] Мобильное приложение (Android)
- [ ] Статистика и аналитика приема

## 📝 Лицензия

MIT

---

**Разработано согласно спецификации Medication Reminder App v1.0**
