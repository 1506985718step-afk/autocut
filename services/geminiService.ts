import { GoogleGenAI, Type } from "@google/genai";
import { Shotcard, DirectorResult } from '../types';
import { AppError, ERROR_CODES, withErrorHandling } from '../utils/errorHandler';

export const generateDirectorResult = async (
  shotcards: Shotcard[],
  stylePrompt: string
): Promise<DirectorResult> => {
  return withErrorHandling(async () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new AppError(
        "API Key 缺失。请在设置中配置 Gemini API Key。",
        ERROR_CODES.API_KEY_MISSING
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const shotDescriptions = shotcards.map(s => 
      `Shot ID: ${s.id} | Description: ${s.description} | Audio: ${s.asrText} | Duration: 10s (approx)`
    ).join('\n');

    const systemInstruction = `
      You are an expert film director and video editor using DaVinci Resolve.
      Your task is to analyze the footage, write a script outline, and create an editing timeline (DSL).
      
      Rules:
      1. **Story Analysis**: Provide a brief creative direction and reasoning for the edit.
      2. **Script Outline**: Break down the video into logical sections/scenes.
      3. **DSL**: Select the best shots to fit the user's requested style. 
      4. Provide all outputs in Chinese (Simplified).
      5. The output must be valid JSON matching the schema.
    `;

    const userPrompt = `
      Available Shots:
      ${shotDescriptions}

      User Request/Style:
      "${stylePrompt}"

      Task:
      Generate a complete Director's Package containing:
      1. Story Analysis
      2. Script Outline
      3. Editing DSL (Sequence 30-60s)
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            storyAnalysis: { type: Type.STRING, description: "Creative direction and story analysis" },
            scriptOutline: {
              type: Type.ARRAY,
              description: "High level script structure",
              items: {
                type: Type.OBJECT,
                properties: {
                  scene: { type: Type.STRING, description: "Scene name e.g. Intro" },
                  content: { type: Type.STRING, description: "What happens in this scene" },
                  estimatedDuration: { type: Type.NUMBER, description: "Duration in seconds" }
                }
              }
            },
            dsl: {
              type: Type.OBJECT,
              description: "The technical editing DSL",
              properties: {
                title: { type: Type.STRING },
                style: { type: Type.STRING },
                totalDuration: { type: Type.NUMBER },
                sequence: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      shotId: { type: Type.STRING },
                      start: { type: Type.STRING, description: "Start timecode relative to timeline 00:00:00" },
                      duration: { type: Type.NUMBER, description: "Duration in seconds" },
                      reasoning: { type: Type.STRING, description: "Why this shot was chosen here" }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!response.text) {
      throw new AppError(
        "AI 未返回有效响应，请重试",
        ERROR_CODES.API_REQUEST_FAILED
      );
    }

    try {
      return JSON.parse(response.text) as DirectorResult;
    } catch (parseError) {
      throw new AppError(
        "AI 响应格式错误，请重试",
        ERROR_CODES.API_REQUEST_FAILED,
        { response: response.text, parseError }
      );
    }
  }, 'generateDirectorResult');
};
