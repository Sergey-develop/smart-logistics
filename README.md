# Грузовые аукционы — SPA

SPA для работы с грузовыми аукционами по OpenAPI-схеме `openapi.auctions.v0.json`: список аукционов с фильтрами и пагинацией, детальная карточка аукциона, история ставок и форма установки собственной ставки. Бэкенда нет — все запросы обслуживает MSW с in-memory "базой" аукционов, которая реально меняет состояние (ставки, цену, статусы) после мутаций.

## Стек

React 18 · TypeScript · Vite · TanStack Router (code-based routing) · TanStack Query · React Hook Form + Zod · MSW · Zustand · Feature-Sliced Design · Vitest.

## Запуск

```bash
npm install
npm run dev       # http://localhost:5173
```

Другие команды:

```bash
npm run build      # tsc -b && vite build
npm run typecheck  # tsc -b --noEmit
npm run lint
npm test           # vitest run — юнит-тесты на чистую логику
```

Backend не нужен: при старте приложения (`src/app/main.tsx`) поднимается MSW-воркер (`src/shared/mocks`), который перехватывает `POST /api/v1/auctions/list`, `GET /api/v1/auctions/:id`, `GET/POST /api/v1/auctions/:id/bets` и отдаёт сгенерированные данные (54 аукциона, детерминированные благодаря seeded PRNG — значения стабильны между перезагрузками страницы в рамках одной сборки).

## Структура (Feature-Sliced Design)

```
src/
  app/       — точка входа, роутер (code-based), провайдеры, глобальные стили
  pages/     — тонкие страницы: auctions-list, auction-detail, auction-bet, not-found
  widgets/   — составные блоки: auction-card, filters-panel, bets-list, app-header
  features/  — пользовательские сценарии с бизнес-логикой:
               auction-filters (URL search params, Zod-схема, request builder),
               set-bet-form (RHF + Zod, мутация, обработка 422),
               toast (Zustand-стор уведомлений)
  entities/  — доменные сущности auction/bet: типы 1:1 с OpenAPI, API-клиенты,
               TanStack Query хуки, ViewModel-мапперы, enum-словари
  shared/    — HTTP-клиент с типизированными ошибками (ProblemDetail/ValidationProblem),
               UI-кит (*.component.tsx), форматирование, справочник городов, MSW-моки
```

Все React-компоненты называются `*.component.tsx` по требованию задания.

## Ключевые решения

- **Роутинг**: `/auctions` (список), `/auctions/$auctionUuid` (карточка, вкладки «Обзор»/«Ставки» через `?tab=`), `/auctions/$auctionUuid/bet` (форма ставки — отдельный роут, открывается по прямой ссылке). Лоадеры роутов прогревают TanStack Query кэш через `ensureQueryData`, что вместе с `defaultPreload: "intent"` на уровне роутера даёт префетч детальной страницы по hover/focus на карточке — без ручного кода в каждой ссылке.
- **Фильтры**: состояние живёт в URL search params, валидируется Zod-схемой (`features/auction-filters/model/search-schema.ts`) с `.catch()`-фолбэками на каждое поле — некорректный/руками отредактированный URL не роняет страницу, а тихо откатывается к дефолту.
- **Мок-бэкенд**: цена, статус пользователя (`Leading`/`Losing`/`Winner`/…) и место в рейтинге ставок не хранятся как отдельные мутируемые поля, а вычисляются из `priceStart` + массива ставок (`shared/mocks/pricing.ts`) — список, карточка и вкладка ставок всегда согласованы между собой.
- **Ограничения из DTO** (`can_set_bet`, `hide_bets_history`, `hide_points_address_and_contacts`, `no_view_cargo_price`) проверяются и на сервере (моки реально не отдают/зануляют данные), и на клиенте (компоненты показывают отдельный empty/locked state, а не просто прячут вёрстку).

## Что проверялось (браузерная проверка)

Ручного клика "на глаз" недостаточно для SPA — проверка проводилась через headless Chromium (Playwright) поверх работающего dev-сервера:

- список: рендер карточек из MSW, применение и сброс фильтров, пагинация, skeleton/empty/error states, мобильная раскладка (390×844) с drawer'ом фильтров;
- детальная страница: разделы «Маршрут», «Груз», «Оплата», «Параметры торгов», обработка 404 (несуществующий UUID);
- вкладка ставок: пустой список, скрытая история (`hide_bets_history`), заполненная таблица со статусами ставок;
- сценарий ставки целиком: невалидная цена → 422 с текстом ошибки под полем → валидная цена (с учётом min/max/step из DTO) → успех → toast → инвалидация кэша → детальная страница показывает обновлённую цену и статус («Лидирует»/«Изменить ставку»).

Именно эта проверка выявила и позволила исправить реальный баг вёрстки (сетка `.auctions-page` считала мобильную кнопку-тоггл фильтров отдельной grid-ячейкой из-за `Fragment`, из-за чего список аукционов уезжал за экран) и баг роутинга (лоадер пробрасывал 404 в дефолтный error boundary роутера вместо кастомного state). Подробности — в `AI_USAGE.md`.

## Тесты

`npm test` — юнит-тесты на чистую логику (43 теста, без рендера компонентов):

- `features/auction-filters/model/__tests__/search-schema.test.ts` — Zod-парсинг search params и fallback-значения;
- `features/auction-filters/lib/__tests__/build-list-request.test.ts` — сборка `AuctionListRequest` из UI-фильтров;
- `shared/lib/__tests__/date.test.ts` — конвертация даты в ISO с офсетом под паттерн из схемы;
- `entities/auction/lib/__tests__/mappers.test.ts` — ViewModel-маппер карточки и таблица решений primary action;
- `entities/bet/lib/__tests__/mappers.test.ts` — маппер ставки, подсчёт участников;
- `features/set-bet-form/model/__tests__/schema.test.ts` — Zod-валидация ставки (min/max/step/fix-price).

## Известные ограничения

- Направление торгов (что считается «лучшей» ценой для каждого `auc_type`), момент технического закрытия торгов и др. бизнес-правила не специфицированы в OpenAPI-схеме напрямую и додуманы в моках по смыслу — см. `AI_USAGE.md`.
- Фильтр по городу — подстрокой по названию, а не по `gc_id`.
- MSW стартует всегда (нет реального бэкенда за пределами этого задания), для прод-контура это нужно явно отсечь.
