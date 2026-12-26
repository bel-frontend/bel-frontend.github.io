# AGENTS.md — праграмы ў вокнах

Патрабаванні — [`SPEC.md`](./SPEC.md).

- Новая праграма: id у `APP_IDS`, радок у `APPS` (`modules/apps/catalog.ts`), радок у `APP_COMPONENTS` (`registry.ts`),
  ключ назвы ў `locales.json`. Група «Праграмы» ў «Пуску» (`APPS_NODE` у `siteTree.ts`), кнопкі панэлі задач і карткі ў «Гульнях» з'явяцца самі.
- Пасьянсы: правілы гульні — асобны файл у `Cards/rules/`, які рэалізуе `SolitaireRules`. Новы пасьянс — новы файл правілаў
  і радок у `Cards/games.tsx`, стол (`SolitaireGame.tsx`) не чапаем.
- Гульні свае: свой код, свае карты і значкі. Не браць графіку, гукі і назвы з Windows ці іншых праграм.
