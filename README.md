лабораторні роботи з розробки веб застосувань
коршуков 14 варіант іп55

## Безпека (практикум 15)

### XSS
- Пошук `innerHTML` у проєкті: одне місце, `listContainer.innerHTML = ''` у функції `renderCards`
  (практикум 7). Воно лише очищує контейнер, дані не підставляються; сама функція зараз не викликається.
- Інтерфейс рендерить React (JSX), який екранує текст. Назва маршруту з форми, з сервера (`/api/routes`)
  і параметри з адреси (`#/difficulty/:level`) показуються як текст. Тестовий рядок
  `<img src=x onerror="alert('XSS')">` у полі назви не виконується (перевірено).
- `dangerouslySetInnerHTML`, `insertAdjacentHTML`, `document.write`, `eval` у коді застосунку не використовуються.
- Дані з сервера перевіряються тими самими обмеженнями, що й поля форми (`isValidRouteRecord`).

### Сторонні скрипти (виправлено)
- Було: React, ReactDOM і Babel підключались з unpkg.com без фіксованої версії (`react@18`,
  `@babel/standalone` без версії) і без перевірки цілісності. Будь-яка зміна файлу на CDN
  виконалась би на сторінці з повним доступом до DOM, localStorage та IndexedDB.
- Стало: точні версії та атрибут `integrity` (SRI, sha384) + `crossorigin="anonymous"`.
  Якщо вміст файлу на CDN зміниться, браузер його не виконає.

### Заголовки сервера (server/server.js)
- Вимкнено `X-Powered-By`, додано `X-Content-Type-Options: nosniff`, `Referrer-Policy`,
  `X-Frame-Options: DENY` і `Content-Security-Policy`.
- CSP містить `'unsafe-inline'` і `'unsafe-eval'`, бо JSX компілюється Babel у браузері.
  Зі збіркою (Vite тощо) ці дозволи можна прибрати.

### Сховища
- IndexedDB `bikeRoutesDB` / `routes`: id, назва, довжина, складність. Чутливих даних немає.
- localStorage: прапорець міграції `routesMigratedToIDB`. Стара копія маршрутів (ключ `routes`
  з практикуму 11) після міграції видаляється.
- Паролів, токенів, персональних даних застосунок не зберігає й не запитує.

### Секрети та HTTPS
- Ключів API і паролів у коді немає: власний сервер не потребує ключа.
- Розгортання: GitHub Pages (https://vladossshouesosss.github.io/pwb/) працює тільки через HTTPS.
  Локальний сервер працює на http://localhost, що для розробки допустимо.
