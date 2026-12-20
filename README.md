# Book Tracker

Вебзастосунок для пошуку книг, перегляду інформації про авторів, ведення особистої бібліотеки зі статусами читання та читацьких нотаток. Фінальний командний проєкт (лабораторна робота №7), **Team 3**.

Дані про книги, авторів та обкладинки завантажуються з [Open Library API](https://openlibrary.org/developers/api) (Search API, Works API, Authors API, Covers API). Особиста бібліотека, статуси читання, річна ціль, оцінки, нотатки та вибрана тема зберігаються в `localStorage`.

- **Демо (Vercel):** https://book-tracker-alpha-three.vercel.app/
- **Дошка задач (GitHub Projects):** https://github.com/users/kartoha28/projects/1/views/1

---

## Команда та зони відповідальності

| Учасник | GitHub | Зона відповідальності (слайси FSD та функції) |
| --- | --- | --- |
| **Владислав Іванів** *(тімлід)* | [@kartoha28](https://github.com/kartoha28) | Каркас проєкту, CI (GitHub Actions), Branch Protection, деплой на Vercel, `app/router` (lazy routes), `shared/api`, `shared/config`, `shared/lib` (`useDebounce`), `entities/book` (DTO, mapper, `bookRepository`, `BookCard`), `widgets/book-list`, `features/search-books`, `features/sort-books`, `pages/catalog` (`useBooksQuery`, синхронізація з `route.query`, пагінація, `<KeepAlive>`, стрічка жанрів) |
| **Максим Кирилюк** | [@maksimkir](https://github.com/maksimkir) | `shared/ui` (`BaseButton`, `BaseInput`, `BaseCard`, `AsyncState`, `AppPagination`), `entities/author` (DTO, mapper, `authorRepository`, `AuthorCard`), розширення `entities/book` для Works API (`getBookDetails`, кеш і `prefetchBookDetails`), `pages/book-details` (`useBookDetails`), `widgets/app-header`, `pages/not-found` |
| **Анатолій Кіндрат** | [@Chimota1](https://github.com/Chimota1) | Pinia setup stores із persistence: `entities/library`, `entities/note`, `entities/reading-goal`; `features/reading-status`, `features/notes-crud` (CRUD + pending state + Toast), `features/note-form` та `features/reading-review-form` (VeeValidate + Zod + PrimeVue Rating), `pages/library` (фільтр за статусом, прогрес річної цілі, оцінки), `pages/notes`, темна тема (`.app-dark`) |

---

## Що вміє застосунок

- **Каталог книг (`/`)**: пошук із debounce (`400 мс`), швидка фільтрація за 11 жанрами Open Library (плюс «Усі»), серверне сортування (релевантність, новіші, старіші, рейтинг, назва) та пагінація. Параметри `q`, `genre`, `sort`, `page` синхронізуються з `route.query`, тож посиланням можна поділитися, а кнопки браузера «Назад / Вперед» працюють коректно.
- **Сторінка книги (`/books/:id`)**: повний опис із Works API, обкладинка, теми, посилання, блок автора з Authors API (біографія, роки життя, фото), статус читання та форма особистої оцінки (зірочки 1–5) і річної цілі.
- **Моя бібліотека (`/library`)**: збережені книги з фільтром за статусом (*Хочу прочитати*, *Читаю*, *Прочитано*), прогрес-бар цілі читання (рахує всі книги зі статусом «Прочитано» відносно заданої цілі), власні оцінки книг і перехід на сторінку деталей.
- **Читацькі нотатки (`/notes`)**: створення, редагування та видалення нотаток до книг із бібліотеки з валідацією, pending-станом та Toast-сповіщеннями.
- **Асинхронний UX**: на сторінках із даними реалізовано стани `loading`, `error` (з кнопкою «Спробувати ще раз»), `empty` та `success`; застарілі HTTP-запити скасовуються через `AbortController`.
- **Адаптивність та теми**: світла й темна теми зі збереженням вибору, коректна верстка від `375px` (мобільне бургер-меню, горизонтальні картки в каталозі).

---

## Технологічний стек

- **Vue 3.5** (`<script setup lang="ts">`, Composition API)
- **TypeScript** (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Vite 6**
- **Vue Router 4** (lazy routes, `createWebHistory`)
- **Pinia 3** (setup stores) + `pinia-plugin-persistedstate`
- **PrimeVue 4** (тема `Aura`, `ToastService`, `Select`, `Rating`, `ProgressBar`, `Paginator`) + **SCSS (BEM)**
- **VeeValidate + Zod** для валідації форм
- **ESLint**, **Steiger** (перевірка FSD), **vue-tsc**, **Husky + lint-staged**

---

## Запуск локально

Потрібен **Node.js 22.22+** (у CI використовується Node.js 22). Змінні оточення не потрібні — Open Library API безкоштовне й не вимагає API key.

```bash
git clone https://github.com/kartoha28/book-tracker.git
cd book-tracker
npm ci
npm run dev
```

Застосунок відкриється на `http://localhost:5173`.

### Скрипти

| Команда | Призначення |
| --- | --- |
| `npm run dev` | Запуск dev-сервера Vite |
| `npm run build` | Production-збірка в `dist/` |
| `npm run preview` | Локальний перегляд зібраного `dist/` |
| `npm run type-check` | Перевірка типів через `vue-tsc --noEmit` |
| `npm run lint` | Перевірка коду ESLint |
| `npm run lint:fix` | Автовиправлення помилок ESLint |
| `npm run lint:fsd` | Перевірка правил Feature-Sliced Design через Steiger |

---

## Архітектура (Feature-Sliced Design)

```text
src/
├── app/         # ініціалізація застосунку, роутер, Pinia, PrimeVue, глобальні стилі
├── pages/       # catalog, book-details, library, notes, not-found
├── widgets/     # app-header, book-list
├── features/    # search-books, sort-books, reading-status, notes-crud, note-form, reading-review-form
├── entities/    # book, author, library, note, reading-goal
└── shared/      # api (openLibraryClient, ApiError), config, lib (useDebounce), ui (5 базових компонентів)
```

- Модулі імпортують лише з **нижчих шарів**; слайси одного шару не імпортують один одного напряму.
- Зовнішній код звертається до слайсу тільки через його публічний API (`index.ts`).
- Типи відповідей Open Library (`*Dto`) ізольовані в `entities/*/api` і перетворюються у доменні моделі через мапери (`bookMapper`, `authorMapper`) — DTO не потрапляють у компоненти.
- Дотримання FSD автоматично перевіряється у CI через `steiger ./src`.

### Маршрути

| Шлях | Сторінка | Опис |
| --- | --- | --- |
| `/` | `CatalogPage` | Каталог книг (`?q`, `?genre`, `?sort`, `?page`) |
| `/books/:id` | `BookDetailsPage` | Деталі книги, автор, оцінка та річна ціль |
| `/library` | `LibraryPage` | Моя бібліотека, фільтр за статусом, прогрес цілі |
| `/notes` | `NotesPage` | CRUD читацьких нотаток до книг |
| `/:pathMatch(.*)*` | `NotFoundPage` | Сторінка 404 |

---

## Розподіл Server State та Client / UI State

- **Server state** (книги каталогу, деталі книги з Works API, інформація про авторів з Authors API) завантажується через `bookRepository` та `authorRepository` (`entities/*/api`), що використовують спільний `openLibraryClient` (`shared/api`). Стани `loading`, `error`, `data` і скасування запитів (`AbortController`) інкапсульовані в composables `useBooksQuery` та `useBookDetails`, без дублювання серверних даних у Pinia.
- **Client / UI state**: бібліотека та статуси читання, нотатки, особисті оцінки й ціль зберігаються у типізованих Pinia setup stores (`useLibraryStore`, `useNotesStore`, `useReadingGoalStore`) з автоматичним збереженням у `localStorage` через `pinia-plugin-persistedstate`; світла/темна тема зберігається напряму в `localStorage` (`book-tracker-theme`).

---

## Реалізовані розширення

1. **VeeValidate + Zod** — схеми валідації для форми нотаток (`NoteForm`) та форми оцінки й річної цілі (`ReadingReviewForm`) із повідомленнями біля полів і блокуванням відправки некоректних даних.
2. **Lazy routes** — усі 5 сторінок у `src/app/router/index.ts` завантажуються динамічно через `() => import(...)`.
3. **`<KeepAlive>` для каталогу** — збереження списку книг і відновлення позиції скролу (`onActivated` / `onDeactivated`) при поверненні зі сторінки деталей.
4. **Prefetch даних при наведенні на картку** — кешування промісів із TTL 5 хв та дедуплікацією запитів (`bookDetailsCache.ts`), запуск через `200 мс` після наведення на `BookCard`.
5. **Темна тема з persistence** — перемикач у шапці сайту (`AppHeader`), клас `.app-dark` на `<html>`, збереження вибору в `localStorage`.

---

## CI та командний процес

Команда працює за **GitHub Flow** із захистом гілки `main` (прямий push заборонено, мінімум 1 Approve, без Squash merge). На кожен PR і push у `main` GitHub Actions запускає:

`npm ci` → `npm run lint` → `npm run type-check` → `npm run lint:fsd` → `npm run build`
