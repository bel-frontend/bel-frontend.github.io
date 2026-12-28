# SPEC.md — Bel-Geek (bel-geek.com), фронт

> Каранёвая спека: мэта, ролі, карта раздзелаў, архітэктура, структура тэчак, індэкс спек, агульныя патрабаванні.
> Патрабаванні фіч — у `SPEC.md` у тэчцы фічы (індэкс — §5). Правілы працы — [`AGENTS.md`](./AGENTS.md).
> API і даныя — `bf_backend/SPEC.md` і `bf_backend/src/modules/<фіча>/SPEC.md`.
>
> Да 2026-12-26 патрабаванні ляжалі ў `docs/v2/REQUIREMENTS.md` і `docs/v2/ADMIN.md`. Іх змест раскладзены па спеках
> модуляў, ID патрабаванняў захаваныя.

Пазнакі: **P0** — патрэбна для запуску v2, **P1** — адразу пасля, **P2** — пазней.
Статус: `ёсць` — ужо ёсць на сайце, `змяняецца` — ёсць, але перарабляем, `новае` — няма.

---

## 1. Мэта і пазіцыянаванне

Bel-Geek — **блог супольнасці** пра тэхналогіі на беларускай мове: артыкулы аўтараў, бясплатныя курсы,
уласныя праекты супольнасці, агляды на YouTube і стрымы ўдзельнікаў на Twitch. Ёсць і невялікі дадатак
«Коратка»: кароткія пераказы тэх-навін з крыніцамі.

### Аснова сайта — артыкулы, а не навіны

Навіны не з'яўляюцца асновай сайта і не задаюць яго выгляд. Правілы:

- На галоўнай першыя месцы займаюць артыкулы, праекты, курсы і супольнасць. «Коратка» — вузкая бакавая калонка
  побач з артыкуламі: 5 апошніх нататак, тэкст без выяў. Уся стужка — на асобнай старонцы `/news`.
- Няма бягучага радка навін, лічыльніка «навін за тыдзень», пазнак «NEW» і «Абноўлена N хвілін таму».
- «Коратка» няма сярод галоўных раздзелаў. Раздзел даступны з блока на галоўнай, з футэра і з меню «Пуск».
- Рассылка, Telegram і профіль гавораць пра артыкулы і праекты, а не пра навіны.
- Колькасць нататак на сайце невялікая (гл. NEWS-6).

Мэты v2:

- «жывы» дызайн (рэтра-стыль АС 90-х, `design/retro`), аднолькава зручны на тэлефоне і камп'ютары;
- ні адзін раздзел не губляецца на мабільнай версіі;
- праекты супольнасці (Goman, DnD, Zaspa і інш.) бачныя з першага экрана;
- новыя фарматы: відэа (YouTube), стрымы (Twitch), гульні;
- сайт успрымаецца як блог супольнасці, а **не як СМІ** (гл. §7).

### Тэрміналогія ў інтэрфейсе

| Пішам | Не пішам |
|---|---|
| блог, супольнасць, аўтары, удзельнікі | выданне, рэдакцыя, журналісты, СМІ |
| «Коратка», нататка, кароткі пераказ, крыніца | навіны дня, стужка навін, эксклюзіў, рэпартаж, «наш карэспандэнт» |
| агляд аўтара, асабістая думка | афіцыйная пазіцыя, заява рэдакцыі |

## 2. Ролі карыстальнікаў

| Роля | Што можа |
|---|---|
| Госць | Чытае артыкулы, «Коратка», урокі; глядзіць відэа і стрымы; гуляе; пераключае тэму, выгляд і мову |
| Чытач (зарэгістраваны) | + лайкі, закладкі, каментары, галасаванне за каментары, падпіска на рассылку, «Нагадаць» пра стрым |
| Аўтар | + піша і рэдагуе свае артыкулы і чарнавікі, ШІ-памочнік у рэдактары |
| Стрымер | Аўтар з прывязаным Twitch-каналам; трапляе ў каталог стрымераў і расклад |
| Мадэратар | + разбірае чаргу: артыкулы, каментары, скаргі, заяўкі стрымераў |
| Адмін / суперадмін | + навіны, медыя, гульні, праекты, курацыя галоўнай, налады. Падрабязна — `src/containers/Admin/SPEC.md` §3 |

## 3. Карта раздзелаў

| Раздзел | URL | Статус | P | Спека |
|---|---|---|---|---|
| Галоўная (+ праекты) | `/` | змяняецца | P0 | `src/containers/Home` |
| Артыкул | `/article/[id]` | змяняецца | P0 | `src/containers/Article` |
| Коратка | `/news`, `/news/[id]` | змяняецца | P1 | `src/containers/News` |
| Урокі | `/lessons` | змяняецца | P0 | `src/app/(non-auth)/lessons` |
| Відэа і стрымы | `/media` | ёсць (MVP) | P1 | `src/containers/Media` |
| Пераклады | `/media/translations` | ёсць | P1 | `src/containers/Translations` |
| Гульні | `/games`, `/games/[section]`, `/games/[section]/[id]` | ёсць | P1 | `src/containers/Games` |
| Жалеза | `/hardware` | ёсць | P1 | `src/containers/TopicFeed` |
| Кантакты | `/contacts` | змяняецца | P0 | — |
| Уваход / Рэгістрацыя | `/login`, `/register` | змяняецца | P0 | `src/containers/Auth` |
| Кабінет аўтара | `/profile` | змяняецца | P0 | `src/containers/Profile` |
| Старонка аўтара | `/author/[slug]` | новае | P0 | `src/containers/Author` |
| Рэдактар / Чарнавік | `/editor/[id]`, `/draft/[id]` | змяняецца | P0 | `src/containers/Editor` |
| Адмінка | `/admin` | змяняецца | P1 | `src/containers/Admin` |
| Праекты | `/projects` (зараз блок `/#projects`) | новае | P0 | `src/containers/Home` |
| Пра нас (дысклеймер) | `/about` | новае | P0 | §7 (POL-2) |
| 404 | — («сіні экран», `components/Bsod`) | ёсць | P0 | — |

Навігацыя — панэль задач з «Пуск» (абалонка, `src/containers/layouts/SPEC.md`). Спіс раздзелаў — `SECTION_LINKS`.

## 4. Архітэктура

Next.js (App Router) + React, MUI (рэтра-тэма) + SCSS-модулі, Redux + redux-saga, i18next (BE / EN).
Бэкэнд — `bf_backend` (Fastify, `api.bel-geek.com`), адрасы API — `src/modules/apiRoutes`.

Прынцып — **малая звязанасць**: код фічы — у тэчках фічы (`containers/<Фіча>` + `modules/<фіча>` + тонкі маршрут у `app/`),
агульнае — у глабальных тэчках і не ведае пра фічы. Кірунак залежнасцей — `AGENTS.md`, «Архітэктура».

### 4.1 Структура тэчак

```
bel-frontend.github.io/
├── AGENTS.md, SPEC.md        правілы і каранёвая спека
├── design/                   макеты: retro/ (крыніца праўды выгляду), v2/ (гісторыя), screenshots/
├── public/lessons/           статычныя ўрокі (HTML)
├── next.config.js            rewrites (чыстыя адрасы ўрокаў) і інш.
└── src/
    ├── app/                  МАРШРУТЫ (тонкія): (non-auth)/ публічныя, (authorized)/ з уваходам, (auth)/ уваход
    │   ├── layout.tsx, not-found.tsx, sitemap.ts, robots.ts, manifest.ts   кампазіцыя
    │   └── (non-auth)/lessons/SPEC.md          урокі (кода ў containers няма)
    │
    ├── containers/<Фіча>/    UI ФІЧ — кожная з SPEC.md (і AGENTS.md, калі ёсць пасткі)
    │   ├── Home  Article  News  Media  Translations  Suggest  Games  TopicFeed
    │   ├── Editor  Profile (кабінет)  Author  Auth  Admin  Contacts
    │   └── layouts/          АБАЛОНКА: Layout (панэль задач, акно старонкі), EmptyLayout — SPEC.md абалонкі
    │
    ├── modules/
    │   ├── <фіча>/           ДАНЫЯ ФІЧ: api.ts, рэестры, стор, тыпы
    │   │                     admin, apps, artickles, authors, chat, comments, files, games, media, news, topics, translations
    │   └── <інфраструктура>/ ГЛАБАЛЬНАЕ: apiRoutes, auth, user, i18next, store, redux, reducers, saga.ts,
    │                         theme, design, viewport, cookies, popups, notification, init, firebase, leaveGuard.ts
    │
    ├── components/           ГЛАБАЛЬНЫЯ КАМПАНЕНТЫ: Retro (Win, PixelIcon), Taskbar, SiteTree, Footer, MD, Popup,
    │                         Buttons, SectionTabs, PageNav, Skeleton, SupportBar, CookiesBanner, Bsod, ThemeToggle, LanguageSwitcher…
    │   └── Apps/             праграмы ў вокнах (Сапёр, пасьянсы) — SPEC.md
    ├── constants/            ГЛАБАЛЬНАЕ: navigation.ts, siteTree.ts (кампазіцыйныя рэестры), date, viewport, users
    ├── helpers/, utils/      ГЛАБАЛЬНЫЯ функцыі
    ├── styles/               ДЫЗАЙН-СІСТЭМА: токены, рэтра, тэма MUI — SPEC.md
    ├── providers/            React-правайдэры (тэма, стор)
    └── assets/               шрыфты, выявы
```

Новая фіча: `containers/<Фіча>/` (+ `SPEC.md`), калі ёсць даныя — `modules/<фіча>/api.ts`, маршрут у `app/`,
радкі ў рэестры навігацыі (`SECTION_LINKS`, `PAGE_WINDOWS`), радок у індэксе спек (§5).

## 5. Індэкс спек

| Спека | Што | Бэкэнд |
|---|---|---|
| [Абалонка](src/containers/layouts/SPEC.md) · [AGENTS](src/containers/layouts/AGENTS.md) | панэль задач, «Пуск», дрэва, футэр, тэмы, мабільная кампаноўка (GEN, MOB) | — |
| [Дызайн-сістэма](src/styles/SPEC.md) · [AGENTS](src/styles/AGENTS.md) | токены, рэтра-кампаненты, выгляд «Класічны» (DS) | — |
| [Галоўная і праекты](src/containers/Home/SPEC.md) | HOME, PRJ | articles, news_bot, media |
| [Артыкул](src/containers/Article/SPEC.md) | ART, каментары | articles, comments |
| [Коратка](src/containers/News/SPEC.md) | NEWS | news_bot |
| [Відэа і стрымы](src/containers/Media/SPEC.md) | MED, YT, TW | media |
| [Прапановы](src/containers/Suggest/SPEC.md) | SUG: форма «Прапанаваць відэа або пераклад» | media, translations |
| [Пераклады](src/containers/Translations/SPEC.md) | TRN: навіны пра пераклады фільмаў, серыялаў і анімэ, прапановы | translations |
| [Гульні](src/containers/Games/SPEC.md) · [AGENTS](src/containers/Games/AGENTS.md) | каталог, табы | games |
| [Праграмы ў вокнах](src/components/Apps/SPEC.md) · [AGENTS](src/components/Apps/AGENTS.md) | Сапёр, пасьянсы (DS-R7) | — |
| [Тэматычныя стужкі](src/containers/TopicFeed/SPEC.md) · [AGENTS](src/containers/TopicFeed/AGENTS.md) | `/hardware`, таб «Навіны» ў «Гульнях» | media, news_bot |
| [Урокі](src/app/(non-auth)/lessons/SPEC.md) | LES | — |
| [Рэдактар](src/containers/Editor/SPEC.md) | EDT, выхад з рэдактара (DS-R8) | articles, files, chat |
| [Кабінет аўтара](src/containers/Profile/SPEC.md) · [AGENTS](src/containers/Profile/AGENTS.md) | USR: укладкі, профіль аўтара, артыкулы, статыстыка | authors, articles, subscribers, files |
| [Старонка аўтара](src/containers/Author/SPEC.md) | APG | authors |
| [Уваход](src/containers/Auth/SPEC.md) | AUTH | auth |
| [Адмінка](src/containers/Admin/SPEC.md) | ролі і правы, чарга, модулі адмінкі (ADM, *-A) | усе `/admin/*` |

## 6. Нефункцыянальныя патрабаванні

- **NFR-1 Прадукцыйнасць (P0):** LCP < 2,5 с, INP < 200 мс, CLS < 0,1 на мабільнай 4G. Lighthouse Performance ≥ 90.
- **NFR-2 Выявы (P0):** `next/image`, AVIF/WebP, `sizes`; вокладкі YouTube праз `i.ytimg.com`; ленівая загрузка ніжэй першага экрана.
- **NFR-3 Даступнасць (P0):** WCAG 2.2 AA: кантраст, `:focus-visible`, «Перайсці да зместу», `aria` для каруселяў і sheet, клавіятурная навігацыя, `prefers-reduced-motion`.
- **NFR-4 SEO (P0):** SSR/ISR для публічных старонак, `generateMetadata`, OG-выявы, JSON-LD (`Article`, `NewsArticle`, `VideoObject`, `BreadcrumbList`), sitemap з навінамі, відэа, гульнямі і праектамі (бярэ спісы з рэестраў).
- **NFR-5 i18n (P0):** BE па змаўчанні, EN; усе тэксты інтэрфейсу ў `locales.json`.
- **NFR-6 Прыватнасць (P0):** YouTube праз `youtube-nocookie.com`, YouTube і Twitch плэеры загружаюцца толькі пасля кліку; ніякіх трэкераў да згоды на cookies.
- **NFR-7 Бяспека (P0):** ключы API (Twitch, goman, YouTube) толькі ў env бэкэнда, не ў кодзе і не на фронце; CSP з дазволенымі `player.twitch.tv`, `www.youtube-nocookie.com`.

## 7. Кантэнт-палітыка і бяспека людзей

- **POL-1 (P0)** Без палітыкі і каляпалітыкі ва ўсіх раздзелах: артыкулы, «Коратка», каментары, відэа, стрымы. Фільтр працуе моўчкі: публічныя тэксты пра палітыку не згадваюць (у тым ліку «Без палітыкі»).
- **POL-2 (P0)** Старонка «Пра нас»: Bel-Geek — блог і супольнасць пра тэхналогіі; не з'яўляецца СМІ і не зарэгістраваны як сеткавае выданне; матэрыялы — асабістая думка аўтараў.
- **POL-3 (P0)** «Коратка» падаецца як агрэгатар: крыніца і спасылка на арыгінал на кожнай навіне.
- **POL-4 (P0)** Мадэрацыя каментароў: скаргі, хаванне адмінам, палітычныя каментары выдаляюцца.
- **POL-5 (P1)** Псеўданімы для аўтараў і стрымераў; публічна не паказваем, хто адкуль.
- **POL-6 (P0)** Перад запускам відэа і стрымаў — кансультацыя юрыста па беларускім медыяправе.

## 8. Этапы ўкаранення

| Этап | Што | Крытэрый гатоўнасці |
|---|---|---|
| 0 | Прататып v2 (`design/v2`, потым `design/retro`) | Зацверджаны дызайн і патрабаванні |
| 1 | Дызайн-сістэма: токены, шрыфт, тэмы, базавыя кампаненты | Старыя старонкі працуюць на новых токенах |
| 2 | Абалонка: панэль задач, «Пуск», футэр | GEN-1, GEN-3…GEN-5, MOB-1, MOB-2 |
| 3 | Галоўная (без відэа) і «Праекты» | HOME-1…4, 6, 7; PRJ-1…4 |
| 4 | Артыкул і каментары | ART-1…7 |
| 5 | «Коратка», урокі, профіль, рэдактар, уваход, кантакты, «Пра нас» | NEWS, LES, USR-1, EDT, AUTH, POL-2 |
| 6 | Відэа і стрымы: бэкэнд (YouTube RSS, Twitch Helix), `/media`, блок на галоўнай | MED-1…7, YT-1, YT-3, TW-1…3 |
| 7 | Стрымеры і напаміны, адмінка медыя | MED-4, MED-5, TW-4, ADM-2, ADM-3 |

Праверка: Lighthouse, ручная праверка на 390 px і 1440 px у абедзвюх тэмах і абодвух выглядах.

## 9. Тэхнічны доўг (звязанасць)

Месцы, дзе код ляжыць не там. Пры змене гэтага кода — пераносім і выкрэсліваем радок.

| Што | Дзе зараз | Куды |
|---|---|---|
| Стылі старонкі `news.page` і інш. бяруць Games, Media, Translations, TopicFeed | `containers/News/style.module.scss` | агульныя стылі старонкі `src/styles/page.module.scss` (або кампанент `components/Page`) |
| `NewsCard` выкарыстоўвае TopicFeed, `VideoGrid` — TopicFeed і Author | `containers/News/components`, `containers/Media/components` | `components/Cards/` (агульныя карткі) |
| `CookiesBanner` (глабальны) імпартуе `PrivacyPolicy` з фічы Auth | `containers/Auth/SignUp/PrivacyPolicy` | `components/PrivacyPolicy` |
| `LikeButton`, `MetaData` (глабальныя) залежаць ад `modules/artickles` | `components/Buttons/LikeButton`, `components/MetaData` | `containers/Article/components` (калі толькі для артыкулаў) або перадаваць даныя праз props |
| Укладкі адмінкі пералічаныя ўручную з індэксамі | `containers/Admin/index.tsx` | рэестр `ADMIN_TABS` (ADM-5) |
| Спіс курсаў урокаў — у старонцы і ў `siteTree.ts` | `app/(non-auth)/lessons/page.tsx`, `LESSON_COURSES` | адзін рэестр `modules/lessons/courses.ts` |

## 10. Рашэнні (агульныя)

Рашэнні па фічах — у спеках фіч.

| Дата | Рашэнне |
|---|---|
| 2026-12-18 | Тэма па змаўчанні — цёмная (GEN-4) — *заменена 2026-12-26* |
| 2026-12-26 | Сайт — блог, а не навінавы праект: навіны ператвораны ў невялікі дадатак «Коратка» (§1, HOME-6, NEWS-1…6). Бягучы радок навін адменены (GEN-2) |
| 2026-12-26 | Рэтра-стыль АС 90-х (`design/retro`) замест сучаснага дызайну v2 для ўсяго сайта. Шапка і tabbar замененыя панэллю задач з «Пуск» (DS-R1…DS-R6) |
| 2026-12-26 | Рэдызайн усіх старонак адразу, а не па этапах 4–5: «Чытанка», «Коратка», урокі, кантакты, уваход, 404 «сіні экран»; профіль, рэдактар і адмінка — праз рэтра-тэму MUI |
| 2026-12-26 | Стары дызайн — другі выгляд «Класічны» ў той жа структуры (DS-R10), а не асобная копія сайта |
| 2026-12-26 | Тэма па змаўчанні — светлая (GEN-4). Хто сам выбраў цёмную, у таго яна застаецца |
| 2026-12-26 | Публічныя тэксты не згадваюць палітыку (POL-1) |
| 2026-12-26 | Спекі ляжаць побач з кодам: каранёвыя `SPEC.md` + `AGENTS.md`, у кожнай фічы `SPEC.md` (+ `AGENTS.md`, калі ёсць пасткі). `docs/v2` раскладзены па модулях. Кожная змена фіксуецца ў спецы ў тым жа камміце |
| 2026-12-26 | Малая звязанасць: код фічы — у тэчках фічы, глабальнае — у глабальных і не ведае пра фічы. Цяперашнія парушэнні — §9 |
| 2026-12-28 | Табы раздзелаў і пагінацыя — агульныя `components/SectionTabs` і `components/PageNav` (былі ў Games, News і Media) |

## 11. Адкрытыя пытанні

1. **MUI** — пакідаем (рэтра-тэма з токенаў) ці паступова пераходзім на свае кампаненты на SCSS-модулях?
2. **Лічыльнікі на галоўнай** — адкуль бяром рэальныя лічбы (аўтары, Telegram)?
3. **EN-версія** — перакладаем толькі інтэрфейс ці і кантэнт?

Пытанні па фічах — у спеках фіч.
