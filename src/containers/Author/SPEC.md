# Старонка аўтара (`/author/[slug]`)

> API — `bf_backend/src/modules/authors/SPEC.md`. Рэдагаванне профілю — кабінет, [`../Profile/SPEC.md`](../Profile/SPEC.md).

## Патрабаванні

- **APG-1 (P0)** Картка аўтара: аватар (або ініцыялы), псеўданім, колькасць артыкулаў, «пра сябе», спасылкі
  (подпіс і значок — рэестр `modules/authors/links.ts`). Email, сапраўднае імя і `user_id` не паказваем (POL-5).
- **APG-2 (P0)** Спіс апублікаваных артыкулаў аўтара (урывак, дата, час чытання, лайкі), па 12, пагінацыя `?page=N`.
- **APG-3 (P0)** SSR + ISR (5 хв), `generateMetadata` (`og:type=profile`), JSON-LD `ProfilePage` / `Person`
  (тэкст экрануецца), `notFound()` для невядомага адраса, старонкі аўтараў у `sitemap.ts`.
- **APG-4 (P0)** Спасылкі на старонку: імя аўтара ў артыкуле (байлайн і «Уласцівасці»), кнопка ў кабінеце.
- **APG-5 (P0)** Акно старонкі — радок у `PAGE_WINDOWS` (`/author`).

## Файлы

`containers/Author/index.tsx` (server component), `style.module.scss`. Маршрут — `app/(non-auth)/author/[slug]/page.tsx`.
Даныя — `modules/authors/api.ts`.

## Рашэнні

| Дата | Рашэнне |
|---|---|
| 2026-12-27 | Свой просты спіс артыкулаў, а не картка `ArticleFile` з галоўнай: яе стылі звязаныя з макетам галоўнай і выглядам «Класічны». Калі картка спатрэбіцца трэцяй старонцы — выносім яе ў `components/` |
