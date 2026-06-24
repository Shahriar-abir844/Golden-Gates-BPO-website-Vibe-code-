# Goldengate Home Solutions — Quote Form Backend

A tiny Node service that receives quote-form submissions and emails them to
**usbdrealtysolutionsllc@gmail.com**. Use this only if you want a self-hosted backend. If you
prefer zero servers, skip this folder and use the Web3Forms option in `script.js`.

## What it does
`POST /api/quote` with JSON `{ name, email, phone, property_address, service_needed, message }`
→ sends a formatted email to `TO_EMAIL` and returns `{ "success": true }`.

## Setup
1. Install Node 18+.
2. In this `server/` folder, run:
   ```
   npm install
   ```
3. Create the Gmail **App Password** (one time):
   - Turn on 2-Step Verification on the Google account.
   - Google Account → Security → 2-Step Verification → **App passwords** → generate one.
   - Copy the 16-character password.
4. Copy `.env.example` to `.env` and fill in `EMAIL_USER`, `EMAIL_APP_PASSWORD`,
   `TO_EMAIL`, and `ALLOWED_ORIGIN`.
5. Start it:
   ```
   npm start
   ```
   You should see `Quote backend listening on :3000`.

## Connect the website to it
In `../script.js`, set:
```js
var QUOTE_ENDPOINT = "https://YOUR-DEPLOYED-URL/api/quote";
```
(When `QUOTE_ENDPOINT` is set, the form posts here instead of Web3Forms.)

## Deploying (so it runs 24/7)
Any Node host works — e.g. **Render** or **Railway** (both have free tiers):
- Create a new Web Service from this folder.
- Build command: `npm install` · Start command: `npm start`
- Add the same environment variables from `.env`.
- Use the service's public URL + `/api/quote` as `QUOTE_ENDPOINT`.

## Notes
- Includes a honeypot check and a light per-IP rate limit (5/min).
- `replyTo` is set to the visitor's email, so you can reply straight from Gmail.
- Keep `.env` private — never commit it.
