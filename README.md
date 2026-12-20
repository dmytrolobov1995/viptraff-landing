# VIP Traff

Адаптивна головна сторінка з новим дизайном на основі контенту viptraff.com.
Нативний JavaScript (ES modules), семантичний HTML, SCSS, Webpack. Без UI-фреймворків та JavaScript runtime-залежностей. Шрифт Onest постачається локально через Fontsource.

## Розробка

Node.js 24 та pnpm 11.25.0:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Локальна адреса: http://127.0.0.1:8080.

```sh
pnpm format       # форматування Prettier
pnpm format:check # перевірка форматування
pnpm build        # production-збірка в dist/
```

## Структура

- `src/index.html` — контент і семантична структура, доступні навіть без JS.
- [AGENTS.md](AGENTS.md) — правила верстки та перевірки змін.
- [src/styles/main.scss](src/styles/main.scss) — порядок підключення SCSS-модулів.
- `src/styles/_tokens.scss` та `_base.scss` — палітра, базова верстка та типографіка.
- `src/styles/components/` і `src/styles/sections/` — елементи інтерфейсу та секції сторінки.
- `src/styles/responsive/` — правила для різних ширин екрана та зменшеного руху.
- `src/modules/navigation.js` — мобільне меню й клавіатурна взаємодія.
- `src/modules/glass.js` — тріщини під час прокручування та розліт фрагментів кнопок.
- `src/modules/scroll-effects.js` і `src/styles/components/_effects.scss` — одноразові анімації секцій.
- `src/modules/language.js` — EN/RU, URL `?lang=ru`, збереження вибору.
- `src/data/translations.json` — переклади.
- `webpack.config.cjs` — dev server, SCSS, мініфікація, хешування асетів.
- `.github/workflows/deploy.yml` — збірка кожного push/PR, деплой main на Pages.

## Публікація

У GitHub Settings → Pages вибрати Source: GitHub Actions. Після push у `main`
workflow перевіряє форматування, створює production-збірку і публікує `dist/`.
Push до інших гілок та pull requests лише перевіряють збірку. Відносні шляхи
підтримують публікацію в підкаталозі репозиторію без ручного base URL.

Кнопки заявки ведуть у https://t.me/DmytoNG; вхід — у https://team.viptraff.com/.
Власного бекенду й імітації відправлених заявок немає. Зображення dashboard —
позначена ілюстрація, не реальні показники. Твердження ≈20% збережене з оригіналу.
Опис старої скляної кнопки замінений відповідно до нового дизайну.
