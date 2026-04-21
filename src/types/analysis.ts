export interface AnalysisResult {
    ingredients: string;
    allergens: string[];
    nova_score: 1 | 2 | 3 | 4 | 0;
    nova_reason: string;
    verdict: string;
}

export interface AnalyzeResponse {
    data: AnalysisResult;
}
