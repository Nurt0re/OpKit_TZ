# OpKit — Mini CRM с управлением задачами в реальном времени

Полнофункциональное мини-CRM приложение, разработанное как оценочное задание для OpKit.
Демонстрирует: JWT аутентификацию, CRUD с проверкой владения, синхронизацию через WebSocket в реальном времени, чистую архитектуру.

## Используемые технологии

| Слой | Технология |
|---|---|
| Frontend | React 18, TypeScript, Zustand, Socket.IO Client, Axios, React Router v6, Vite |
| Backend | NestJS 10, TypeScript, Passport-JWT, Socket.IO, class-validator |
| База данных | PostgreSQL 16 (Prisma ORM, миграции) |
| Кэш/Брокер | Redis 7 (готов для масштабирования сессий/pub-sub) |
| DevOps | Docker Compose |

---

## Инструкция по локальному запуску

### Требования

- Node.js 20+
- Docker + Docker Compose
- npm 10+

### 1. Клонирование и установка

```bash
git clone <repo-url> opkit
cd opkit
```

### 2. Запуск инфраструктуры

```bash
# Запускает PostgreSQL на порте :5432 и Redis на :6379
docker compose up -d

# Проверьте статус контейнеров
docker compose ps
```

### 3. Backend

```bash
cd backend


# Установите зависимости
npm install

# Выполните миграцию Prisma (создаст таблицы)
npx prisma migrate dev --name init

# Сгенерируйте Prisma клиент
npx prisma generate

# Запустите dev сервер (http://localhost:3001)
npm run start:dev
```

### 4. Frontend

```bash
cd ../frontend


# Установите зависимости
npm install

# Запустите dev сервер (http://localhost:5173)
npm run dev
```

### 5. Проверка синхронизации в реальном времени

1. Откройте `http://localhost:5173` в **двух вкладках браузера**
2. Зарегистрируйте аккаунт в одной вкладке, авторизуйтесь в другой с тем же аккаунтом
3. Создайте или измените статус задачи в одной вкладке — другая обновится мгновенно

---

## Описание структуры проекта

```
opkit/
├── docker-compose.yml          # PostgreSQL + Redis
├── backend/                    # NestJS приложение
│   ├── prisma/
│   │   ├── schema.prisma       # Единственный источник истины для DB схемы
│   │   └── migrations/         # Версионированные SQL миграции
│   └── src/
│       ├── main.ts             # Запуск приложения: GlobalPipes, CORS, фильтры
│       ├── app.module.ts       # Корневой модуль
│       ├── common/             # Общие утилиты
│       │   ├── decorators/
│       │   │   └── current-user.decorator.ts  # Декоратор параметра @CurrentUser()
│       │   └── filters/
│       │       └── http-exception.filter.ts   # Нормализованные ответы об ошибках
│       ├── prisma/             # PrismaService (глобальный сервис)
│       ├── auth/               # Модуль аутентификации
│       │   ├── dto/            # RegisterDto, LoginDto, JwtPayload типы
│       │   ├── guards/         # JwtAuthGuard
│       │   ├── strategies/     # JwtStrategy (проверка пользователя в БД при каждом запросе)
│       │   ├── auth.service.ts # Хеширование bcrypt, безопасная проверка входа
│       │   └── auth.controller.ts
│       ├── tasks/              # Модуль задач
│       │   ├── dto/            # CreateTaskDto, UpdateTaskDto
│       │   ├── tasks.service.ts       # Проверка владения, трансляция событий
│       │   ├── tasks.controller.ts    # Тонкий HTTP слой
│       │   └── tasks.service.spec.ts  # Unit тесты
│       └── websocket/          # WebSocket модуль
│           ├── tasks.gateway.ts       # Socket.IO gateway, namespace /tasks
│           ├── socket-events.ts       # Константы событий и типы payload
│           └── tasks.gateway.spec.ts  # Unit тесты gateway
└── frontend/                   # React приложение
    └── src/
        ├── types/index.ts      # Доменные типы, SOCKET_EVENTS
        ├── api/                # API клиент
        │   ├── client.ts       # Axios экземпляр (интерцептор auth, обработка 401)
        │   ├── auth.api.ts
        │   └── tasks.api.ts
        ├── store/              # Zustand хранилища
        │   ├── auth.store.ts   # Аутентификация и localStorage
        │   └── tasks.store.ts  # CRUD и оптимистичные обновления
        ├── hooks/              # React хуки
        │   └── useSocket.ts    # Socket.IO lifecycle, привязка событий → store
        ├── components/         # React компоненты
        │   ├── layout/ProtectedRoute.tsx  # Защищённый маршрут
        │   └── tasks/
        │       ├── KanbanBoard.tsx    # Канбан с 3 колонками
        │       ├── TaskCard.tsx       # Карточка задачи
        │       └── CreateTaskForm.tsx # Форма создания задачи
        └── pages/              # Страницы приложения
            ├── LoginPage.tsx
            ├── RegisterPage.tsx
            └── TasksPage.tsx   # Основная страница с задачами
```

---

## Основные компоненты

### Backend (NestJS)

**Модули:**
- **Auth** — Регистрация, вход, JWT валидация
- **Tasks** — CRUD операции над задачами с проверкой владения
- **Prisma** — Глобальный сервис для работы с БД
- **WebSocket** — Трансляция событий изменения задач в реальном времени

**Ключевые файлы:**
- `main.ts` — Конфигурация: GlobalPipes, CORS, фильтры ошибок
- `auth/strategies/jwt.strategy.ts` — Валидация JWT токенов
- `tasks/tasks.service.ts` — Бизнес логика с проверкой владения
- `websocket/tasks.gateway.ts` — WebSocket трансляция событий

### Frontend (React + TypeScript)

**Структура:**
- **Pages** — Основные страницы (Login, Register, Tasks)
- **Components** — Переиспользуемые компоненты (TaskCard, KanbanBoard)
- **Store** — Zustand хранилища для состояния приложения
- **API** — Axios клиент с интерцепторами
- **Hooks** — useSocket для управления WebSocket подключением
- **Types** — Типы доменной модели

**Основные возможности:**
- Создание, редактирование, удаление задач
- Изменение статуса задач (To Do → In Progress → Done)
- Движение статуса в обе стороны (вперед и назад)
- Редактирование названия и описания задачи
- Синхронизация в реальном времени через WebSocket между вкладками

---

## API Reference

### Аутентификация

```
POST /api/auth/register
Body: { "email": "user@example.com", "password": "password123" }
Response 201: { "accessToken": "...", "user": { "id": "...", "email": "..." } }

POST /api/auth/login
Body: { "email": "user@example.com", "password": "password123" }
Response 200: { "accessToken": "...", "user": { "id": "...", "email": "..." } }
```

### Задачи (требуется `Authorization: Bearer <token>`)

```
GET    /api/tasks           → Task[]
POST   /api/tasks           Body: { title, description? } → Task (201)
PATCH  /api/tasks/:id       Body: { title?, description?, status? } → Task
DELETE /api/tasks/:id       → 204 No Content
```

### WebSocket

Подключение: `ws://localhost:3001/tasks`

События от сервера:

```
task:created  → { task: Task, timestamp: string }
task:updated  → { task: Task, timestamp: string }
task:deleted  → { taskId: string, userId: string, timestamp: string }
```

### Формат ошибок (все endpoints)

```json
{
  "statusCode": 422,
  "message": ["title must be longer than or equal to 1 characters"],
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/api/tasks"
}
```

---

## Запуск тестов

```bash
cd backend

# Все unit тесты
npm test

# Watch режим
npm run test:watch

# Отчёт о покрытии
npm run test:cov
```

**Покрытие тестами:**
- `AuthService` — регистрация, вход, конфликты, безопасность
- `TasksService` — получение всех, создание, обновление, удаление
- `TasksGateway` — проверка формата всех 3 типов событий

---

## Архитектурные решения

**REST как источник истины** — все изменения проходят через REST API, WebSocket только трансляет результаты

**Оптимистичные обновления** — UI обновляется мгновенно, затем синхронизируется с сервером

**Проверка владения в сервисе** — `assertOwnership()` проверяет право доступа перед любой мутацией

**Идемпотентные WebSocket обработчики** — предотвращение дубликатов при одновременных обновлениях
