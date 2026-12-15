# Hostinger React demo

A Vite/React static site with `/page1` and `/page2`. Page 2 lists and creates messages using PocketBase's REST API.

## Sample API

The site also includes a standalone PHP endpoint at `GET /api/hello.php`. It returns JSON:

```json
{"message":"Hello from the sample API!"}
```

PHP must be enabled on the hosting server. Vite does not execute PHP, so to try the endpoint locally, run `php -S 127.0.0.1:8000 -t public` and visit `http://127.0.0.1:8000/api/hello.php`. Other methods return HTTP 405.

## PocketBase setup

The supplied PocketBase server is configured in `.env`. It must be running separately from this static site. For your own server, follow the [PocketBase deployment guide](https://pocketbase.io/docs/going-to-production/) and expose it over HTTPS when the site uses HTTPS; Hostinger shared web hosting serves the static site but does not run the PocketBase server.

In the PocketBase dashboard, create a **base** collection named `messages` with a required plain-text field `text` (maximum 200 characters). For this public demo, set the collection's **list** and **create** API rules to empty strings (public access); leave view, update and delete locked. The app uses `GET` and `POST` on `/api/collections/messages/records`. It displays the first page of results.

Public creation allows anyone to submit data. Use authentication, appropriate API rules, rate limiting and moderation before using this beyond a demo. Do not put admin credentials or other secrets in the frontend.

## Development

Use Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

The URL is embedded at build time and must be reachable by visitors' browsers; it is not a secret. Override it with an environment variable or an untracked `.env.local` file, for example `VITE_POCKETBASE_URL=http://127.0.0.1:8090` for a local server. If the URL is empty, Page 2 shows setup instructions. Configure any proxy or CORS restrictions to allow the site's origin.

## Deploy to Hostinger

```sh
npm run build
```

To use a different server, set `VITE_POCKETBASE_URL` before building. Upload the **contents** of `dist`, including the hidden `.htaccess` file, to the domain's `public_html` directory. The included Apache rewrite serves the app for direct visits to `/page1` and `/page2`; ensure `mod_rewrite` and `.htaccess` overrides are enabled. This configuration assumes deployment at the domain root. PocketBase must remain running separately and be accessible from the browser.
