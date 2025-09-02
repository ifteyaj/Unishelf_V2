
import { GoogleGenAI, Type } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("Gemini API key not found. Smart Suggestions will not work. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

/**
 * Gets smart book suggestions based on a book title.
 * @param bookTitle The title of the book to get suggestions for.
 * @returns A promise that resolves to an array of suggested book titles.
 */
export const getSmartSuggestions = async (bookTitle: string): Promise<string[]> => {
  if (!API_KEY) {
    // Return mock data or an error if API key is not available
    return new Promise(resolve => setTimeout(() => resolve([
      "Fundamentals of Physics by Halliday, Resnick, Walker",
      "Quantum Physics for Dummies",
      "The Elegant Universe by Brian Greene",
    ]), 1000));
  }
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Based on the academic book "${bookTitle}", suggest three other related academic books or seminal papers.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              description: "A list of three suggested book or paper titles.",
              items: {
                type: Type.STRING
              }
            }
          }
        },
        // Disable thinking for faster, more focused response for this simple task
        thinkingConfig: { thinkingBudget: 0 } 
      }
    });

    const jsonText = response.text.trim();
    if (!jsonText) {
        throw new Error("Received an empty response from the API.");
    }

    const result = JSON.parse(jsonText);
    return result.suggestions || [];

  } catch (error) {
    console.error("Error fetching smart suggestions from Gemini API:", error);
    if (error instanceof Error && error.message.includes('API_KEY_INVALID')) {
      throw new Error("The provided Gemini API key is invalid or has expired.");
    }
    throw new Error("Could not fetch smart suggestions. Please try again later.");
  }
};
