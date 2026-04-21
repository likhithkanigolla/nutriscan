import { GoogleGenerativeAI } from "@google/generative-ai";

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

export async function analyzeWithGemini(base64Image: string, mimeType: string, apiKey: string) {
    const genAI = new GoogleGenerativeAI(apiKey);
    // Using gemini-2.0-flash as specified
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const imagePart = {
        inlineData: {
            data: base64Image,
            mimeType
        },
    };

    const result = await model.generateContent({
        contents: [
            {
                role: "user",
                parts: [
                    { text: promptText },
                    imagePart
                ]
            }
        ],
        generationConfig: {
            responseMimeType: "application/json"
        }
    });

    const text = result.response.text();
    try {
        const rawData = JSON.parse(text);
        // Simple validation could go here
        return rawData;
    } catch (err) {
        throw new Error("Failed to parse Gemini response as JSON.");
    }
}
