# NutriScan

NutriScan is a single-page web app that analyzes a food label image and returns a clear allergen summary plus a NOVA processing score. It is built for production deployment on Firebase with a secure serverless backend and typed validation.

## Google Cloud Services Used and Why
1. Gemini 2.0 Flash: food label understanding with multimodal vision and reasoning.
2. Cloud Functions gen 2: secure backend endpoint for input validation and Gemini calls.
3. Firebase Hosting: global CDN delivery for the React SPA.
4. Secret Manager: protects the Gemini API key from source control and client exposure.
5. Cloud Logging: captures request and runtime logs automatically from Cloud Functions.

## Local Development
1. Install dependencies.

```bash
npm install
cd functions && npm install && cd ..
```

2. Configure required environment/secrets.

```bash
firebase functions:secrets:set GEMINI_API_KEY
```

Set frontend Firebase values in your local shell or CI environment:

```bash
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_APP_ID
```

3. Set a CORS origin for callable requests (Cloud Function runtime environment variable).

```bash
# PowerShell example for local emulation session:
$env:HOSTING_ORIGIN="https://YOUR_PROJECT_ID.web.app"
```

4. Run frontend + emulators.

```bash
npm run dev
firebase emulators:start
```

## Tests
Run all tests from the root:

```bash
npm test
```

Run only UI tests:

```bash
npm run test:ui
```

Run only backend tests:

```bash
cd functions && npm test
```

## Deployment
Build and deploy hosting + functions:

```bash
npm run build
firebase deploy --only hosting,functions
```

## Security Note
The Gemini API key is never committed in source or .env files. It is stored in Secret Manager and injected at runtime through Cloud Functions secrets (`GEMINI_API_KEY`).
