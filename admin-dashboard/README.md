# Order Management Admin Dashboard

Учебный проект управления заказами: Angular frontend и Express backend.

## Структура проекта

```text
admin-dashboard/
├── admin-dashboard-be/       # Express + TypeScript backend
│   ├── src/
│   │   ├── app.ts            # Express-приложение и middleware
│   │   ├── features/orders/  # Маршруты, контроллеры, сервис и хранилище заказов
│   │   └── shared/           # Общие ошибки, типы и middleware
│   └── package.json
└── admin-dashboard-fe/       # Angular 21 frontend
    ├── src/app/
    │   ├── core/             # HTTP-сервис и общая инфраструктура
    │   ├── features/orders/  # Список и детали заказа
    │   ├── layout/           # Общий layout приложения
    │   ├── models/           # Типы заказов и статистики
    │   └── shared/           # Общие helpers
    └── package.json
```

Другие каталоги репозитория содержат отдельные учебные проекты или материалы курса.

## Бизнес-логика заказов

Основная backend-бизнес-логика находится в `admin-dashboard-be/src/features/orders/`:

- `orders.service.ts` — получение заказов, фильтрация, сортировка, поиск, обновление статуса и приоритета, расчёт статистики.
- `orders.repository.ts` — in-memory хранилище заказов и операции чтения/обновления.
- `orders.helpers.ts` — нормализация и проверка статусов, приоритетов и параметров сортировки.
- `orders.mapper.ts` — преобразование сущности заказа в DTO ответа API.
- `orders.controller.ts` — проверка HTTP-параметров и вызов сервисов.
- `orders.routes.ts` — маршруты Express API.

Основные backend-правила:

- Выручка считается только по заказам со статусом `delivered`.
- Статистика содержит общее число заказов, выручку, средний чек, количество pending и urgent заказов.
- При обновлении статуса или приоритета обновляется поле `updatedAt`.
- Поддерживаемые статусы: `pending`, `processing`, `shipped`, `delivered`, `cancelled`.
- Поддерживаемые приоритеты: `low`, `normal`, `high`, `urgent`.
- Данные хранятся в памяти и сбрасываются после перезапуска backend.

Frontend-бизнес-логика прежде всего находится в компонентах `admin-dashboard-fe/src/app/features/orders/`:

- список заказов отвечает за поиск, фильтрацию, сортировку и обновление записей;
- детали заказа отвечают за загрузку заказа, изменение статуса и приоритета;
- HTTP-взаимодействие выполняется через `src/app/core/services/order.service.ts`.

## Запуск

Backend:

```powershell
cd admin-dashboard-be
npm install
npm run dev
```

Frontend в отдельном терминале:

```powershell
cd admin-dashboard-fe
npm install
npm start
```

- Backend: `http://localhost:3000`
- Frontend: `http://localhost:4200`

## API заказов

- `GET /orders`
- `GET /orders/stats`
- `GET /orders/:id`
- `PATCH /orders/:id/status`
- `PATCH /orders/:id/priority`

Подробная документация backend и frontend находится в их локальных `README.md`.

## Проблемы до рефакторинга

- В backend-сервисе DTO вручную формировались в нескольких местах.
- Валидация статусов повторялась в сервисе и контроллере.
- Получение одного заказа проходило через несколько однотипных обёрток.
- В обновлении статуса и приоритета дублировались проверки существования, обращения к репозиторию и обработки ошибок.
- Фильтрация статуса и приоритета разделяла логику сервиса и общего helper.
- Во frontend крупные компоненты списка и деталей смешивали отображение, загрузку данных, фильтрацию и обновление записей.

## Изменения в результате рефакторинга

Локальный backend-рефакторинг выполнен с сохранением API и существующей структуры проекта:

- [orders.service.ts](admin-dashboard-be/src/features/orders/orders.service.ts) стал использовать общий mapper для DTO списка, деталей и обновлений.
- В `orders.service.ts` добавлена общая локальная функция обновления статуса или приоритета.
- [orders.controller.ts](admin-dashboard-be/src/features/orders/orders.controller.ts) стал использовать общий helper `isKnownOrderStatus`.
- Удалены неиспользуемые обёртки получения одного заказа; контроллер вызывает `getOrderById` напрямую.
- Фильтрация статуса и приоритета перенесена в существующий helper сортировки и фильтрации.
- Правила поиска оставлены в сервисе, поскольку они отличаются от общей helper-логики.
- В корневой [`.gitignore`](../.gitignore) добавлены исключения для вложенных зависимостей и артефактов сборки.

Поведение API, коды ошибок, структура ответов и in-memory модель данных намеренно не менялись.
