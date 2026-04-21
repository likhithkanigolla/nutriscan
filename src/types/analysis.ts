export const ALLOWED_ALLERGENS = [
    'peanuts',
    'tree nuts',
    'milk',
    'eggs',
    'soy',
    'wheat',
    'fish',
    'shellfish',
] as const;

export type AllowedAllergen = (typeof ALLOWED_ALLERGENS)[number];
export type NovaScore = 0 | 1 | 2 | 3 | 4;

export interface AnalysisResult {
    ingredients: string;
    allergens: AllowedAllergen[];
    nova_score: NovaScore;
    nova_reason: string;
    verdict: string;
}

export interface AnalyzePayload {
    image: string;
    mimeType: 'image/jpeg' | 'image/png';
}

export interface AnalyzeResponse {
    data: AnalysisResult;
}
