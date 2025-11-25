import { GoogleGenAI, Modality } from "@google/genai";
import { ImageSize } from "../types";
import { decode, decodeAudioData, getAudioContext } from "../utils/audio";

// Helper to ensure fresh instance with latest key
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const checkApiKey = async (): Promise<boolean> => {
  if (window.aistudio && window.aistudio.hasSelectedApiKey) {
    return await window.aistudio.hasSelectedApiKey();
  }
  return !!process.env.API_KEY;
};

export const promptApiKeySelection = async (): Promise<void> => {
  if (window.aistudio && window.aistudio.openSelectKey) {
    await window.aistudio.openSelectKey();
  } else {
    console.warn("AI Studio API Key selection not available in this environment.");
  }
};

export const generateMeditationScript = async (topic: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Write a short, soothing guided meditation script (approx 100-150 words) focused on: "${topic}". 
    Do not include stage directions like [Pause] or [Breathe]. Just the spoken words.`,
  });
  
  if (response.text) {
      return response.text;
  }
  throw new Error("Failed to generate script");
};

export const generateMeditationImage = async (topic: string, size: ImageSize): Promise<string> => {
  const ai = getAI();
  // Using the requested image model
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: {
      parts: [
        {
          text: `A serene, abstract, calming, high-quality spiritual art background image representing: ${topic}. Soft colors, minimalist, dreamlike.`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
        imageSize: size, // Dynamic size: 1K, 2K, or 4K
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
};

export const generateMeditationAudio = async (text: string): Promise<AudioBuffer> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-preview-tts',
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' }, // Calming voice
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("No audio generated");

  const ctx = getAudioContext();
  const audioBuffer = await decodeAudioData(
    decode(base64Audio),
    ctx
  );
  return audioBuffer;
};

export const chatWithGemini = async (history: {role: 'user' | 'model', text: string}[], newMessage: string, contextTopic: string) => {
    const ai = getAI();
    const chat = ai.chats.create({
        model: 'gemini-3-pro-preview',
        history: [
            {
                role: 'user',
                parts: [{ text: `System Instruction: You are a gentle, wise meditation guide. The user is currently experiencing a meditation session about "${contextTopic}". Answer their questions briefly and calmly.` }]
            },
            {
                role: 'model',
                parts: [{ text: "I understand. I am ready to guide and support the user." }]
            },
            ...history.map(h => ({
                role: h.role,
                parts: [{ text: h.text }]
            }))
        ]
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text;
}