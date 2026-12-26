# Рэдактар і чарнавікі

> API — `bf_backend/src/modules/articles/SPEC.md`, `files/SPEC.md`, `chat/SPEC.md` (ШІ-памочнік).

## Патрабаванні

- **EDT-1 (P0)** Рэдактар: Markdown / прагляд (у т. л. у асобным акне), спойлеры, загрузка выяў, ШІ-памочнік (праверка мовы, прапановы), чарнавікі.
- **DS-R8 (P0)** З рэдактара заўсёды можна выйсці: панэль «← На галоўную / Мае артыкулы / Адкрыць артыкул», кнопка × у акне старонкі вядзе на галоўную. Калі ёсць незахаваныя змены, пры пераходзе праз панэль задач, «Пуск» або × пытаемся пацверджання, а пры закрыцці ўкладкі спрацоўвае `beforeunload` (`modules/leaveGuard.ts`).
- **EDT-2 (P0)** Стужка падтрымкі (DS-R9) у рэдактары не паказваецца.

## Файлы

`containers/Editor/index.tsx`, `hooks.ts`, `constants.ts`, `renderMarkdown.ts`, `usePreviewWindow.ts`,
`components/` (`EditorChatDrawer` — ШІ-памочнік, `SpoilerButton`, `UploadController`). Маршруты — `app/(authorized)/editor/[id]`, `draft/[id]`.
Даныя — `modules/artickles`, `modules/files`, `modules/chat`.

## Рашэнні

| Дата | Рашэнне |
|---|---|
| 2026-12-26 | Выхад з рэдактара з праверкай незахаваных змен (DS-R8) |
