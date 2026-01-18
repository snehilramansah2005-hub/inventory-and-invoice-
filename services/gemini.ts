import { GoogleGenAI } from "@google/genai";

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        console.warn("API Key not found in environment variables");
        return null;
    }
    return new GoogleGenAI({ apiKey });
};

export const GeminiService = {
    generateItemDescription: async (itemName: string, category: string): Promise<string> => {
        const client = getClient();
        if (!client) return "API Key missing. Please configure your environment.";

        try {
            const prompt = `Write a concise, professional product description (max 2 sentences) for a hardware store item.
            Item Name: ${itemName}
            Category: ${category}
            The tone should be technical and suitable for contractors or DIY enthusiasts.`;

            const response = await client.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt,
            });

            return response.text?.trim() || "No description generated.";
        } catch (error) {
            console.error("Gemini API Error:", error);
            return "Failed to generate description. Please try again.";
        }
    },

    analyzeSalesTrends: async (salesData: string): Promise<string> => {
        const client = getClient();
        if (!client) return "API Key missing.";

        try {
            const prompt = `Analyze this sales summary for a hardware store and provide 3 brief, actionable insights (bullet points).
            Data: ${salesData}`;

             const response = await client.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt,
            });
            return response.text?.trim() || "No insights available.";
        } catch (error) {
            console.error("Gemini API Error:", error);
            return "Could not analyze data at this time.";
        }
    }
};