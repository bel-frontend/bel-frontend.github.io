# AGENTS.md — тэматычныя стужкі

Патрабаванні — [`SPEC.md`](./SPEC.md).

> ⚠️ Без каманды карыстальніка не камітуем і не пушым (гл. каранёвы `AGENTS.md`).

- Новая тэма з уласнай старонкай: радок у `TOPIC_FEEDS` з `page`, маршрут `src/app/(non-auth)/<path>/page.tsx`
  (`<TopicPage feed={...} />`), радок у `SECTION_LINKS` і `PAGE_WINDOWS`. Sitemap бярэ старонкі з рэестра сам.
- Тэма без старонкі (таб у іншым раздзеле) — радок у `TOPIC_FEEDS` без `page` і `<TopicFeed feed={...} />` у тым раздзеле.
