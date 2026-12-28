# Гульні (`/games`)

> API і даныя — `bf_backend/src/modules/games/SPEC.md`. Адмінка — укладка «Гульні» (`Admin/components/GamesTab.tsx`).
> Пасткі і як дадаць таб — [`AGENTS.md`](./AGENTS.md).

## Патрабаванні

- **GAM-1 (P1)** Рубрыка «Гульні»: каталог, які вядзе адмін. Браўзерныя гульні (часта open source) убудоўваюцца ў акно, калі сайт гульні гэта дазваляе, астатнія застаюцца спасылкамі.
- **GAM-2 (P1)** Табы з рэестра `GAME_SECTIONS`: «Навіны» (відэа пра гульні за апошні тыдзень вышэй, потым навіны катэгорыі `games`), «Лакалізацыі» (першы — belarusian.games), «Беларускія гульні», «Open source». Першы таб адкрываецца на `/games`, астатнія — на `/games/<id>`.
- **GAM-3 (P1)** Уласная старонка гульні `/games/<section>/<id>` ёсць, калі гульня `embed` або мае `body` (markdown). Інакш картка вядзе на сайт гульні.
- **GAM-4 (P1)** Убудаваныя праграмы (Сапёр, пасьянсы) паказваюцца ў раздзеле як карткі (`builtins`). На мабільным значок «Гульні» на стале замяніў «Сапёр».
- **GAM-5 (P1)** Табы, маршруты, sitemap, дрэва і выбар раздзела ў адмінцы бяруцца з аднаго рэестра.

## Файлы

`containers/Games/GamesPage.tsx`, `GameView.tsx`, `components/` (`GameCard`, `AppCard`, `GamePlayer`),
`sections/` (`FeedSection`, `CatalogSection`, `index.ts` — `SECTION_RENDERERS`). Даныя — `modules/games/api.ts`
(`hasOwnPage`, `gameHref`), рэестр — `modules/games/sections.ts`. Маршруты — `app/(non-auth)/games` (+ `metadata.ts`). Табы — агульны `components/SectionTabs`.

## Рашэнні

| Дата | Рашэнне |
|---|---|
| 2026-12-26 | Рубрыка «Гульні» — каталог адміна; «Сапёр» — першая картка |
| 2026-12-26 | Табы «Навіны», «Лакалізацыі», «Беларускія гульні», «Open source» — у адным рэестры `sections.ts` |
