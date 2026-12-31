# AGENTS.md — гульні

Патрабаванні — [`SPEC.md`](./SPEC.md).

> ⚠️ Без каманды карыстальніка не камітуем і не пушым (гл. каранёвы `AGENTS.md`).

- Рэестр раздзелаў — `src/modules/games/sections.ts` (`GAME_SECTIONS`). Першы раздзел адкрываецца на `/games`,
  астатнія — на `/games/<id>`. З рэестра бяруцца табы, маршруты, sitemap і выбар раздзела ў адмінцы.
- `kind` раздзела: `feed` (відэа + навіны, `sections/FeedSection.tsx`) або `catalog` (гульні з бэкэнда з `section = id`,
  `sections/CatalogSection.tsx`). Мапа рэндэраў — `sections/index.ts`.
- Новы таб-каталог: дадаць радок з `kind: 'catalog'` у `GAME_SECTIONS`. Бэкэнд і адмінку чапаць не трэба.
  Новы від таба: дадаць `kind`, кампанент у `sections/` і радок у `SECTION_RENDERERS`.
- `defaultGameKind: 'link'` у раздзеле: гульні там спампоўваюць. Адмінка падстаўляе «Спасылка» і не паказвае падказку пра ўбудоўванне.
- Убудаваныя праграмы паказваюцца ў раздзеле праз `builtins: AppId[]`, картка — `components/AppCard.tsx`.
- Свая старонка гульні — па `hasOwnPage` / `gameHref` у `src/modules/games/api.ts`, не дубляваць умову ў JSX.
- Таб «Навіны» — тэматычная стужка `feed: 'games'` (`src/containers/TopicFeed`).
