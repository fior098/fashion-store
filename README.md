# Fashion Store — Backend (NestJS)

**Полноценный бэкенд интернет-магазина модной одежды** с SSR-рендерингом, GraphQL + REST API, Firebase Auth и хранилищем Yandex Object Storage.

**[Демо](https://m3312-omarovfazil-back.onrender.com)**

---

## История проекта

Проект прошёл несколько этапов переписывания:

1. **Статичный сайт на Java** — чистый HTML/CSS/JS + сервлеты.
2. **Фронтенд на React** — современный интерфейс.
3. **Полноценный бэкенд на NestJS (Node.js)** — текущая версия.

В финальной версии добавлено:
- Server-Side Rendering (EJS)
- Аутентификация через **Google** (Firebase Auth)
- Хранение изображений в **Yandex Object Storage**
- Админ-панель
- GraphQL + REST API
- SSE-уведомления

---

## Основные возможности

- **Аутентификация** через Google (Firebase)
- **SSR** на EJS (главная, каталог, товары, категории, заказы, блог и т.д.)
- **Админка** (управление товарами, категориями, заказами)
- **Yandex Object Storage** для загрузки и отдачи изображений
- **GraphQL API** + **REST API** (Swagger)
- **Prisma ORM** + PostgreSQL
- **Роли**: `user` и `admin`
- **SSE** — серверные события (обновление товаров в реальном времени)
- **Защита** от сложных GraphQL-запросов (Complexity Plugin)
- **ETag + кэширование**, логирование ошибок, тайминги

---

## Технологический стек

| Слой              | Технологии |
|-------------------|----------|
| **Фреймворк**     | NestJS |
| **Рендеринг**     | EJS + Express |
| **База данных**   | PostgreSQL + Prisma |
| **Аутентификация**| Firebase Auth (Google) |
| **Хранилище**     | Yandex Object Storage |
| **API**           | REST + GraphQL (Apollo) |
| **Документация**  | Swagger |
| **Деплой**        | Render.com |
| **Дополнительно** | TypeScript, Docker-ready, CI/CD готов |

---

## Структура базы данных

1. **User** — Пользователи (email, name, role)
2. **Category** — Категории товаров
3. **Product** — Товары (связь с категорией + отзывы)
4. **Order** — Заказы
5. **OrderItem** — Позиции в заказе
6. **Review** — Отзывы к товарам
