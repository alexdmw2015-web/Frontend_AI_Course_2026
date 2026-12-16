# Property Rental Dashboard

Демонстрационное приложение для управления портфелем арендуемой недвижимости. В интерфейсе доступны сводная статистика, поиск и фильтрация объектов, просмотр деталей, изменение статуса и ведение заметок с датой создания.

## Структура проекта

```text
property-rental/
├── property-rental-dashboard/       # React frontend
│   └── src/
│       ├── app/                     # Приложение и маршруты
│       ├── components/              # Переиспользуемые UI-компоненты
│       ├── hooks/                   # Загрузка и изменение данных
│       ├── layouts/                 # Общий макет страниц
│       ├── pages/                   # Dashboard, список и детали объекта
│       ├── services/                # HTTP-клиент и вызовы API
│       ├── test/                    # Тестовые данные и настройка
│       ├── types/                   # TypeScript-типы
│       └── utils/                   # Форматирование и константы
└── property-rental-dashboard-be/    # Node.js / Express API
    ├── server.js                    # Запуск API
    └── src/
        ├── controllers/             # Обработка HTTP-запросов
        ├── data/                    # Начальные данные
        ├── middleware/              # Валидация и обработка ошибок
        ├── routes/                  # API-маршруты
        ├── services/                # Бизнес-логика
        ├── store/                   # Хранилище объектов в памяти
        └── utils/                   # Форматирование ответов и ошибки
```

## Заметки к объектам

На странице объекта можно создавать отдельные заметки, просматривать их историю и даты, редактировать и удалять заметки. Удаление требует подтверждения. Карточка объекта показывает количество заметок.

Основные изменения frontend:

- `src/pages/PropertyDetailPage.tsx` — форма создания, история, редактирование и удаление заметок.
- `src/hooks/useProperty.ts` — операции с заметками и обновление деталей после изменений.
- `src/services/apiClient.ts` и `src/services/propertyService.ts` — поддержка DELETE-запроса и вызов API удаления.
- `src/components/properties/PropertyCard.tsx` — отображение счётчика заметок.
- Тесты в `src/pages/PropertyDetailPage.test.tsx`, `src/pages/PropertiesPage.test.tsx`, `src/services/apiClient.test.ts` и `src/services/propertyService.test.ts` — проверка сценариев заметок, счётчика и запросов.

Backend уже предоставлял API для создания, редактирования и удаления заметок, поэтому его маршруты и сервисы для этой функциональности не менялись.

## Запуск локально

Нужны Node.js `20.19+` или `22.12+` и npm. Запустите frontend и backend в отдельных терминалах.

Backend:

```powershell
cd property-rental-dashboard-be
npm ci
npm run dev
```

Frontend:

```powershell
cd property-rental-dashboard
npm ci
npm run dev
```

Откройте адрес Vite, обычно `http://localhost:5173`. API работает на `http://localhost:4000`; frontend проксирует запросы `/api` на этот адрес.

## Проверки frontend

Из каталога `property-rental-dashboard`:

```powershell
npm run test:run
npm run lint
npm run build
```

## Примечания

- Демонстрационные данные находятся в `property-rental-dashboard-be/src/data/seed.js` и хранятся backend в памяти. Изменения сбрасываются при перезапуске API.
- Фотографии объектов загружаются с Unsplash, поэтому для них нужен доступ к интернету.
