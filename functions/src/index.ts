import { setGlobalOptions } from "firebase-functions/v2";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { analyzeWithGemini } from "./geminiClient";

// Set global options for v2 functions
setGlobalOptions({ maxInstances: 10, region: "us-central1" });

export const analyzeLabel = onCall(
    { secrets: ["GEMINI_API_KEY"], cors: true }, // Ideally cors would be restricted to Firebase Hosting origin
    async (request) => {
        // Only accept JPEG/PNG
        const { image, mimeType } = request.data;

        if (!image || typeof image !== 'string') {
            throw new HttpsError("invalid-argument", "Missing or invalid image base64 data");
        }

        if (mimeType !== 'image/jpeg' && mimeType !== 'image/png') {
            throw new HttpsError("invalid-argument", "Only JPEG/PNG are accepted.");
        }

        try {
            const apiKey = process.env.GEMINI_API_KEY;
            if (!apiKey) {
                throw new HttpsError("internal", "API key not configured");
            }

            const result = await analyzeWithGemini(image, mimeType, apiKey);
            return result;
        } catch (error: any) {
            console.error("Analysis Error:", error);
            throw new HttpsError("internal", error.message || "Failed to analyze label");
        }
    }
);
