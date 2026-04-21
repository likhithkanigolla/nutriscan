"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeWithGemini = exports.parseGeminiResponse = exports.GeminiParseError = void 0;
const analysis_1 = require("../../src/types/analysis");
const promptText = `
You are a certified nutrition analyst. Analyze the food label in this image.
Return ONLY valid JSON in this exact schema:
{
  "ingredients": string,
  "allergens": string[],
  "nova_score": 1 | 2 | 3 | 4,
  "nova_reason": string,
  "verdict": string
}
Rules:
- allergens: only from [peanuts, tree nuts, milk, eggs, soy, wheat, fish, shellfish]
- nova_score: 1=unprocessed, 2=minimally processed, 3=processed, 4=ultra-processed
- nova_reason: one sentence max
- verdict: 2 friendly sentences for a consumer; be direct, not alarmist
- If the image is not a food label, return nova_score: 0 and explain in verdict
`;
const allowedAllergens = new Set(analysis_1.ALLOWED_ALLERGENS);
class GeminiParseError extends Error {
    code;
    constructor(message, code) {
        super(message);
        this.name = 'GeminiParseError';
        this.code = code;
    }
}
exports.GeminiParseError = GeminiParseError;
const isAllowedAllergen = (value) => (typeof value === 'string' && allowedAllergens.has(value));
const isObject = (value) => (typeof value === 'object' && value !== null);
const parseAnalysis = (raw) => {
    if (!isObject(raw)) {
        throw new GeminiParseError('Gemini response must be an object.', 'INVALID_SCHEMA');
    }
    let ingredients = typeof raw.ingredients === 'string' ? raw.ingredients.trim() : '';
    if (!ingredients)
        ingredients = 'Not specified';
    let safeAllergens = [];
    if (Array.isArray(raw.allergens)) {
        safeAllergens = raw.allergens.filter(isAllowedAllergen);
    }
    else if (typeof raw.allergens === 'string' && isAllowedAllergen(raw.allergens)) {
        safeAllergens = [raw.allergens];
    }
    let novaScore = 0;
    const rawScore = Number(raw.nova_score);
    if (!isNaN(rawScore) && [0, 1, 2, 3, 4].includes(rawScore)) {
        novaScore = rawScore;
    }
    let novaReason = typeof raw.nova_reason === 'string' ? raw.nova_reason.trim() : '';
    if (!novaReason)
        novaReason = 'Could not determine NOVA classification reason.';
    let verdict = typeof raw.verdict === 'string' ? raw.verdict.trim() : '';
    if (!verdict)
        verdict = 'No verdict provided.';
    return {
        ingredients,
        allergens: safeAllergens,
        nova_score: novaScore,
        nova_reason: novaReason,
        verdict,
    };
};
const parseGeminiResponse = (jsonText) => {
    try {
        const decoded = JSON.parse(jsonText);
        return parseAnalysis(decoded);
    }
    catch (error) {
        if (error instanceof GeminiParseError) {
            throw error;
        }
        throw new GeminiParseError('Failed to parse Gemini response as JSON.', 'INVALID_JSON');
    }
};
exports.parseGeminiResponse = parseGeminiResponse;
const analyzeWithGemini = async (base64Image, mimeType, apiKey) => {
    const { GoogleGenerativeAI } = await Promise.resolve().then(() => __importStar(require('@google/generative-ai')));
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });
    const imagePart = {
        inlineData: {
            data: base64Image,
            mimeType,
        },
    };
    try {
        const result = await model.generateContent({
            contents: [
                {
                    role: 'user',
                    parts: [{ text: promptText }, imagePart],
                },
            ],
            generationConfig: {
                responseMimeType: 'application/json',
            },
        });
        return (0, exports.parseGeminiResponse)(result.response.text());
    }
    catch (error) {
        if (error instanceof GeminiParseError) {
            throw error;
        }
        const message = error instanceof Error ? error.message : 'Gemini request failed.';
        throw new Error(message);
    }
};
exports.analyzeWithGemini = analyzeWithGemini;
//# sourceMappingURL=geminiClient.js.map