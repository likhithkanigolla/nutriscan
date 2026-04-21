import { analyzeWithGemini, parseGeminiResponse } from '../../functions/src/geminiClient';
import { validateAnalyzePayload, RequestValidationError } from '../../functions/src/index';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Mock the GoogleGenerativeAI module
jest.mock('@google/generative-ai');

describe('analyzeWithGemini', () => {
    const mockGenerateContent = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        (GoogleGenerativeAI as jest.Mock).mockImplementation(() => ({
            getGenerativeModel: jest.fn().mockReturnValue({
                generateContent: mockGenerateContent,
            }),
        }));
    });

    it('should return parsed JSON when Gemini returns valid JSON response', async () => {
        const mockResponseText = JSON.stringify({
            ingredients: 'Water, Sugar',
            allergens: [],
            nova_score: 1,
            nova_reason: 'Simple ingredients',
            verdict: 'Good to go. Keep portions balanced.',
        });

        mockGenerateContent.mockResolvedValueOnce({
            response: {
                text: () => mockResponseText,
            },
        });

        const result = await analyzeWithGemini('base64string', 'image/jpeg', 'fake-api-key');

        expect(result).toHaveProperty('nova_score', 1);
        expect(result.allergens).toHaveLength(0);
    });

    it('should throw an error if Gemini returns invalid JSON', async () => {
        mockGenerateContent.mockResolvedValueOnce({
            response: {
                text: () => 'Invalid JSON string here',
            },
        });

        await expect(
            analyzeWithGemini('base64string', 'image/jpeg', 'fake-api-key')
        ).rejects.toThrow('Failed to parse Gemini response as JSON.');
    });
});

describe('parseGeminiResponse', () => {
    it('returns typed result for valid schema', () => {
        const parsed = parseGeminiResponse(JSON.stringify({
            ingredients: 'Water, Salt',
            allergens: ['milk'],
            nova_score: 2,
            nova_reason: 'Contains few additives.',
            verdict: 'Generally okay. Check sodium intake.',
        }));

        expect(parsed.nova_score).toBe(2);
        expect(parsed.allergens).toEqual(['milk']);
    });
});

describe('validateAnalyzePayload', () => {
    it('rejects non-image uploads with invalid-argument error code', () => {
        expect(() => validateAnalyzePayload({ image: 'base64', mimeType: 'application/pdf' }, 'application/json'))
            .toThrow(RequestValidationError);

        try {
            validateAnalyzePayload({ image: 'base64', mimeType: 'application/pdf' }, 'application/json');
        } catch (errorValue) {
            const error = errorValue as RequestValidationError;
            expect(error.code).toBe('invalid-argument');
            expect(error.message).toContain('Only JPEG/PNG images are accepted.');
        }
    });
});
