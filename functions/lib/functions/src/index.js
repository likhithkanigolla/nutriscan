"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeLabel = exports.validateAnalyzePayload = exports.RequestValidationError = void 0;
const v2_1 = require("firebase-functions/v2");
const https_1 = require("firebase-functions/v2/https");
const firebase_functions_1 = require("firebase-functions");
const geminiClient_1 = require("./geminiClient");
(0, v2_1.setGlobalOptions)({ maxInstances: 10, region: 'us-central1' });
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const BASE64_PADDING = 4;
const getApproxBase64Bytes = (value) => {
    const normalizedLength = value.replace(/=+$/, '').length;
    return Math.floor((normalizedLength * 3) / BASE64_PADDING);
};
class RequestValidationError extends Error {
    code;
    constructor(message, code = 'invalid-argument') {
        super(message);
        this.name = 'RequestValidationError';
        this.code = code;
    }
}
exports.RequestValidationError = RequestValidationError;
const validateAnalyzePayload = (rawData, contentType) => {
    if (!contentType || !contentType.includes('application/json')) {
        throw new RequestValidationError('Content-Type must be application/json.', 'failed-precondition');
    }
    if (typeof rawData !== 'object' || rawData === null) {
        throw new RequestValidationError('Request payload must be a valid object.');
    }
    const payload = rawData;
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
exports.validateAnalyzePayload = validateAnalyzePayload;
exports.analyzeLabel = (0, https_1.onCall)({ cors: true }, async (request) => {
    try {
        const payload = (0, exports.validateAnalyzePayload)(request.data, request.rawRequest.headers['content-type']);
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new https_1.HttpsError('internal', 'GEMINI_API_KEY is not configured.');
        }
        const result = await (0, geminiClient_1.analyzeWithGemini)(payload.image, payload.mimeType, apiKey);
        firebase_functions_1.logger.info('Label analyzed', { mimeType: payload.mimeType, novaScore: result.nova_score });
        return result;
    }
    catch (error) {
        firebase_functions_1.logger.error('Analysis error', error);
        if (error instanceof https_1.HttpsError) {
            throw error;
        }
        if (error instanceof RequestValidationError) {
            throw new https_1.HttpsError(error.code, error.message);
        }
        if (error instanceof geminiClient_1.GeminiParseError) {
            throw new https_1.HttpsError('internal', `Gemini response parsing failed: ${error.code}`);
        }
        const message = error instanceof Error ? error.message : 'Failed to analyze label.';
        throw new https_1.HttpsError('internal', message);
    }
});
//# sourceMappingURL=index.js.map