/*
simple local server of the app "Карта веломаршрутів" (practical work 14)
- GET /api/routes      - list of routes from data/routes.json
- GET /api/routes/:id  - one route or 404 with JSON message
- static files of the client (index.html, css, js, assets) from the project folder,
  so the page and the API work on the same origin (one port, no CORS)
 */
const path = require('path');
const express = require('express');
const routes = require('./data/routes.json');

const PORT = process.env.PORT || 3000;
// client part lives one folder up: index.html, css/, js/, assets/
const CLIENT_DIR = path.join(__dirname, '..');

const app = express();

// logs every request: method, url, status, time (to see what the browser asks)
app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start} ms)`);
    });
    next();
});

/*
security headers for every response (practical work 15)
- X-Powered-By is turned off, so the server doesn't tell that it is Express
- nosniff: browser uses Content-Type as is (JSON is never treated as HTML/JS)
- Content-Security-Policy: scripts only from this server and unpkg.com,
  fetch only to this server, no plugins, no <base>, page can't be put into iframe.
  'unsafe-inline' and 'unsafe-eval' are needed only because Babel compiles JSX
  in the browser and runs result as inline script; with a build step they can be removed
 */
app.disable('x-powered-by');
app.use((req, res, next) => {
    res.set({
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'X-Frame-Options': 'DENY',
        'Content-Security-Policy': [
            "default-src 'self'",
            "script-src 'self' https://unpkg.com 'unsafe-inline' 'unsafe-eval'",
            "style-src 'self'",
            "img-src 'self' data:",
            "connect-src 'self'",
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self'",
            "frame-ancestors 'none'",
        ].join('; '),
    });
    next();
});

// api

// list of all routes, res.json sets Content-Type: application/json
app.get('/api/routes', (req, res) => {
    res.json(routes);
});

// one route by id, 404 with JSON message if there is no such route
app.get('/api/routes/:id', (req, res) => {
    const route = routes.find((r) => String(r.id) === req.params.id);
    if (!route) {
        return res.status(404).json({ error: `Маршрут з id ${req.params.id} не знайдено` });
    }
    res.json(route);
});

// any other /api/... path: JSON 404, not an HTML page
app.use('/api', (req, res) => {
    res.status(404).json({ error: `Ендпоінт ${req.method} ${req.originalUrl} не існує` });
});

// static files of the client

// only client folders are served, so server.js, package.json
// and node_modules can't be downloaded through the browser
app.get('/', (req, res) => {
    res.sendFile(path.join(CLIENT_DIR, 'index.html'));
});
app.use('/css', express.static(path.join(CLIENT_DIR, 'css')));
app.use('/js', express.static(path.join(CLIENT_DIR, 'js')));
app.use('/assets', express.static(path.join(CLIENT_DIR, 'assets')));

// everything else - 404
app.use((req, res) => {
    res.status(404).type('text/plain; charset=utf-8').send('Сторінку не знайдено');
});

app.listen(PORT, () => {
    console.log(`Сервер запущено на http://localhost:${PORT}`);
});
