# NutriScan

NutriScan is a production-grade, single-page web application that scans a food label photo and instantly returns an allergen report along with a NOVA ultra-processing score.

## Google Cloud Services Used
1. **Gemini 2.0 Flash**: Powers our food label understanding using multimodal vision and reasoning to extract allergens, score processing levels, and give diet-friendly verdicts.
2. **Cloud Functions (gen 2)**: Provides our secure serverless backend, handling API validation and execution.
3. **Firebase Hosting**: Deploys our frontend assets globally on a fast CDN.
4. **Secret Manager**: Securely stores the `GEMINI_API_KEY` to prevent leaks. It is exposed to the Cloud Function at runtime.
5. **Cloud Logging**: Automatically logs our analysis requests passing through the Cloud Function.

## Security Note about Secret Manager
The Gemini API key is *never* committed to this repository. It must be stored in Google Cloud Secret Manager. The Cloud Function securely retrieves it at runtime using Firebase's built-in Secret Manager integration (`secrets: ["GEMINI_API_KEY"]`).

## Quick Start

### How to Run Locally
1. Ensure you have the Firebase CLI installed (`npm i -g firebase-tools`).
2. Run `npm install` in the root directory.
3. Run `npm install` inside the `functions/` directory.
4. Set up an emulator secret for local development if needed, or rely on live secrets.
5. Start local instances using Firebase Emulators:
```bash
npm run dev
# or for full emulation:
firebase emulators:start
```

### How to Run Tests
The repository uses Vitest for frontend and Jest for backend functions testing.
```bash
# Frontend Tests
npm test

# Backend Tests
cd functions && npm test
```
