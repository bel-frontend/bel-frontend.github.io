# Уваход і рэгістрацыя

> API — `bf_backend/src/modules/auth/SPEC.md`.

## Патрабаванні

- **AUTH-1 (P0)** Уваход і рэгістрацыя ў рэтра-стылі (MUI-тэма).
- **AUTH-2 (P0)** Пры рэгістрацыі — згода з палітыкай прыватнасці (`SignUp/PrivacyPolicy`).
- **AUTH-3 (P0)** Забанены карыстальнік бачыць прычыну бану (памылка тыпу `banned` з бэкэнда).

## Файлы

`containers/Auth/Auth` (уваход), `SignUp` (+ `PrivacyPolicy`), `AuthContext`. Маршруты — `app/(auth)/login`, `register`.
Сесія — `modules/auth`, `modules/user`. ⚠️ `PrivacyPolicy` выкарыстоўвае і глабальны `CookiesBanner` (тэхнічны доўг, каранёвы `SPEC.md` §9).
