import { analyzeWithGemini } from '../../functions/src/geminiClient';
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

    it('should return parsed JSON when Gemini returns valid JSON array', async () => {
        const mockResponseText = JSON.stringify({
            ingredients: 'Water, Sugar',
            allergens: [],
            nova_score: 1,
            nova_reason: 'Simple ingredients',
            verdict: 'Good to go!',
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
