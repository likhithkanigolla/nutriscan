import {
    ALLOWED_ALLERGENS,
    type AnalysisResult,
    type AllowedAllergen,
    type NovaScore,
} from '../../src/types/analysis';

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

const allowedAllergens = new Set<string>(ALLOWED_ALLERGENS);

export class GeminiParseError extends Error {
    public readonly code: 'INVALID_JSON' | 'INVALID_SCHEMA';

    constructor(message: string, code: 'INVALID_JSON' | 'INVALID_SCHEMA') {
        super(message);
        this.name = 'GeminiParseError';
        this.code = code;
    }
}

const isAllowedAllergen = (value: unknown): value is AllowedAllergen => (
    typeof value === 'string' && allowedAllergens.has(value)
);

const isObject = (value: unknown): value is Record<string, unknown> => (
    typeof value === 'object' && value !== null
);

const parseAnalysis = (raw: unknown): AnalysisResult => {
    if (!isObject(raw)) {
        throw new GeminiParseError('Gemini response must be an object.', 'INVALID_SCHEMA');
    }

    let ingredients = typeof raw.ingredients === 'string' ? raw.ingredients.trim() : '';
    if (!ingredients) ingredients = 'Not specified';

    let safeAllergens: AllowedAllergen[] = [];
    if (Array.isArray(raw.allergens)) {
        safeAllergens = raw.allergens.filter(isAllowedAllergen) as AllowedAllergen[];
    } else if (typeof raw.allergens === 'string' && isAllowedAllergen(raw.allergens)) {
        safeAllergens = [raw.allergens];
    }

    let novaScore: NovaScore = 0;
    const rawScore = Number(raw.nova_score);
    if (!isNaN(rawScore) && [0, 1, 2, 3, 4].includes(rawScore)) {
        novaScore = rawScore as NovaScore;
    }

    let novaReason = typeof raw.nova_reason === 'string' ? raw.nova_reason.trim() : '';
    if (!novaReason) novaReason = 'Could not determine NOVA classification reason.';

    let verdict = typeof raw.verdict === 'string' ? raw.verdict.trim() : '';
    if (!verdict) verdict = 'No verdict provided.';

    return {
        ingredients,
        allergens: safeAllergens,
        nova_score: novaScore,
        nova_reason: novaReason,
        verdict,
    };
};

export const parseGeminiResponse = (jsonText: string): AnalysisResult => {
    try {
        const decoded = JSON.parse(jsonText) as unknown;
        return parseAnalysis(decoded);
    } catch (error) {
        if (error instanceof GeminiParseError) {
            throw error;
        }
        throw new GeminiParseError('Failed to parse Gemini response as JSON.', 'INVALID_JSON');
    }
};

export const analyzeWithGemini = async (
    base64Image: string,
    mimeType: 'image/jpeg' | 'image/png',
    apiKey: string,
): Promise<AnalysisResult> => {
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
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

        return parseGeminiResponse(result.response.text());
    } catch (error) {
        if (error instanceof GeminiParseError) {
            throw error;
        }
        const message = error instanceof Error ? error.message : 'Gemini request failed.';
        throw new Error(message);
    }
};
