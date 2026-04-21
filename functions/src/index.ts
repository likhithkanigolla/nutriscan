import { setGlobalOptions } from 'firebase-functions/v2';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { logger } from 'firebase-functions';
import { analyzeWithGemini, GeminiParseError } from './geminiClient';
import type { AnalyzePayload } from '../../src/types/analysis';

setGlobalOptions({ maxInstances: 10, region: 'us-central1' });

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const BASE64_PADDING = 4;

const getApproxBase64Bytes = (value: string): number => {
    const normalizedLength = value.replace(/=+$/, '').length;
    return Math.floor((normalizedLength * 3) / BASE64_PADDING);
};

export class RequestValidationError extends Error {
    public readonly code: 'invalid-argument' | 'failed-precondition';

    constructor(message: string, code: 'invalid-argument' | 'failed-precondition' = 'invalid-argument') {
        super(message);
        this.name = 'RequestValidationError';
        this.code = code;
    }
}

export const validateAnalyzePayload = (rawData: unknown, contentType: string | undefined): AnalyzePayload => {
    if (!contentType || !contentType.includes('application/json')) {
        throw new RequestValidationError('Content-Type must be application/json.', 'failed-precondition');
    }

    if (typeof rawData !== 'object' || rawData === null) {
        throw new RequestValidationError('Request payload must be a valid object.');
    }

    const payload = rawData as Record<string, unknown>;
    const { image, mimeType } = payload;

    if (typeof image !== 'string' || image.trim().length === 0) {
        throw new RequestValidationError('Missing or invalid image base64 data.');
    }

    if (mimeType !== 'image/jpeg' && mimeType !== 'image/png') {
        throw new RequestValidationError('Only JPEG/PNG images are accepted.');
    }

    if (getApproxBase64Bytes(image) > MAX_IMAGE_BYTES) {
        throw new RequestValidationError('Image must be 4MB or smaller.');
    }

    return { image, mimeType };
};



export const analyzeLabel = onCall(
    { cors: true },
    async (request: any) => {
        try {
            const payload = validateAnalyzePayload(
                request.data,
                request.rawRequest.headers['content-type'],
            );

            const apiKey = process.env.GEMINI_API_KEY;
            if (!apiKey) {
                throw new HttpsError('internal', 'GEMINI_API_KEY is not configured.');
            }

            const result = await analyzeWithGemini(payload.image, payload.mimeType, apiKey);
            logger.info('Label analyzed', { mimeType: payload.mimeType, novaScore: result.nova_score });
            return result;
        } catch (error) {
            logger.error('Analysis error', error);
            if (error instanceof HttpsError) {
                throw error;
            }
            if (error instanceof RequestValidationError) {
                throw new HttpsError(error.code, error.message);
            }
            if (error instanceof GeminiParseError) {
                throw new HttpsError('internal', `Gemini response parsing failed: ${error.code}`);
            }
            const message = error instanceof Error ? error.message : 'Failed to analyze label.';
            throw new HttpsError('internal', message);
        }
    },
);
