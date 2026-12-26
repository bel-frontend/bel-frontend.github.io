# AGENTS.md — абалонка і навігацыя

Патрабаванні — [`SPEC.md`](./SPEC.md).

> ⚠️ Без каманды карыстальніка не камітуем і не пушым (гл. каранёвы `AGENTS.md`).

- Раздзелы сайта — `SECTION_LINKS` (`src/constants/navigation.ts`): «Пуск», футэр, дрэва.
- Дрэва з укладкамі — `SITE_TREE` (`src/constants/siteTree.ts`). Укладкі не дублююцца, а бяруцца з рэестраў
  раздзелаў (`NEWS_CATEGORIES`, `MEDIA_TOPIC_LIST`, `GAME_SECTIONS`, `PROJECT_LINKS`, `SOCIAL_LINKS`, `LESSON_COURSES`).
  Новы раздзел ці таб з'яўляецца ў дрэве сам. Каб раздзел атрымаў укладкі, дадайце радок у `SECTION_CHILDREN`.
- Адзін кампанент `SiteTree` (`src/components/SiteTree`) малюе і дрэва правадыра на галоўнай (`variant="tree"`, [+]/[−]),
  і меню «Пуск» (`variant="menu"`, ▸/▾). Раздзел бягучай старонкі раскрываецца сам.
  У «Пуску» ўключаны `accordion`: адначасова раскрыта толькі адна група, каб меню змяшчалася на экране.
- Значкі на стале — толькі галоўнае, спіс `DESKTOP_ICONS` у `Home/components/retro/DesktopIcons.tsx`.
- Старонка-акно (кнопка на панэлі задач, загаловак `C:\BEL-GEEK\…`) рэгіструецца ў `PAGE_WINDOWS`.
- `useSearchParams` у кампанентах layout (панэль задач, «Пуск») не выкарыстоўваць: ён патрабуе Suspense ва ўсім layout.
  Query чытаецца з `window.location.search` пры адкрыцці меню.
- На сэнсарных экранах «Пуск» не ставіць фокус у пошук (выскоквае клавіятура).
- `navigation.ts` і `siteTree.ts` — кампазіцыйныя рэестры: ім можна ведаць пра фічы. Астатнім глабальным кампанентам — не.
