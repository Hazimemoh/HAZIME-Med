import { GoogleGenAI } from "@google/genai";
import { TranslatedArticle } from "../types";

const NYT_API_KEY = (import.meta.env.VITE_NYT_API_KEY && import.meta.env.VITE_NYT_API_KEY !== "MY_NYT_API_KEY") 
  ? import.meta.env.VITE_NYT_API_KEY 
  : "GPYo3myHNPXGYRz3O9KlvPUKeCWrpItt5RGYUCd0a6X8HK88";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY || "" });

export const fetchTopStories = async (category: string = 'home'): Promise<TranslatedArticle[]> => {
  try {
    const url = `https://api.nytimes.com/svc/topstories/v2/${category}.json?api-key=${NYT_API_KEY}`;
    console.log(`Fetching news from: ${category}`);
    
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error(`NYT API Error: ${response.status} ${response.statusText}`);
      const errorData = await response.json().catch(() => ({}));
      
      if (response.status === 401) {
        throw new Error('API Key Unauthorized. The key might still be activating or is incorrect.');
      } else if (response.status === 429) {
        throw new Error('Too many requests. Please wait a minute.');
      }
      throw new Error(`News API Error: ${response.statusText} (${response.status})`);
    }
    
    const data = await response.json();
    return data.results as TranslatedArticle[];
  } catch (error) {
    console.error('Fetch error:', error);
    throw error;
  }
};

export const translateArticle = async (article: TranslatedArticle): Promise<TranslatedArticle> => {
  if (!GEMINI_API_KEY) return article;

  try {
    const model = "gemini-3-flash-preview";
    const prompt = `Translate the following news article title and abstract into Arabic. 
    Return ONLY a JSON object with keys "translatedTitle" and "translatedAbstract".
    
    Title: ${article.title}
    Abstract: ${article.abstract}`;

    const result = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const translation = JSON.parse(result.text || "{}");
    return {
      ...article,
      translatedTitle: translation.translatedTitle,
      translatedAbstract: translation.translatedAbstract,
    };
  } catch (error) {
    console.error('Translation error:', error);
    return article;
  }
};
