# Профіль

## Патрабаванні

- **USR-1 (P0)** Профіль: аватар, імя, email, статыстыка (артыкулы, лайкі, чарнавікі), рассылка «Лепшае за тыдзень» (пераключальнік), укладкі «Мае артыкулы / Чарнавікі / Закладкі» са статусамі.
- **USR-2 (P1)** Аўтар можа ўказаць псеўданім і схаваць сапраўднае імя ў публічным профілі (POL-5).
- **USR-3 (P1)** Стрымер прывязвае Twitch-канал (OAuth Twitch) — `bf_backend` media TW-4.

## Файлы

`containers/Profile/index.tsx`, `components/MyArtickles`, `components/AllArtickles`. Маршрут — `app/(authorized)/profile`.
Даныя — `modules/artickles`, `modules/user`; рассылка — `bf_backend` `subscribers`.
