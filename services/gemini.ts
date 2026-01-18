import { GoogleGenAI, Content, Part, Modality } from "@google/genai";
import { Message, ModuleId, Attachment } from '../types';
import { BASE_SYSTEM_INSTRUCTION, MODULE_SPECIFIC_INSTRUCTIONS } from '../constants';

// Liste blanche des MIME types supportés par l'API Gemini
const ALLOWED_MIME_TYPES = [
  'image/jpeg', 
  'image/png', 
  'image/webp', 
  'application/pdf', 
  'text/plain'
];

const getModelForModule = (moduleId: ModuleId): string => {
  switch (moduleId) {
    case ModuleId.VISION:
      return 'gemini-2.5-flash-image';
    case ModuleId.TECH:
    case ModuleId.STRATEGIE:
      return 'gemini-3-pro-preview';
    case ModuleId.REDACTION:
    case ModuleId.SAVOIR:
    default:
      return 'gemini-3-flash-preview';
  }
};

interface AuxiliumResponse {
  text: string;
  attachments?: Attachment[];
}

export const generateAuxiliumResponse = async (
  currentMessage: string,
  history: Message[],
  moduleId: ModuleId,
  attachments?: Attachment[]
): Promise<AuxiliumResponse> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY is missing. Please set it in your environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const modelName = getModelForModule(moduleId);
  const systemInstruction = `${BASE_SYSTEM_INSTRUCTION}\n\n${MODULE_SPECIFIC_INSTRUCTIONS[moduleId]}\n\nYou are capable of analyzing multiple files. Note: Only JPEG, PNG, WEBP, PDF, and TXT are supported.`;

  const contents: Content[] = history.map((msg) => ({
    role: msg.role,
    parts: [
      ...(msg.attachments || [])
        .filter(att => ALLOWED_MIME_TYPES.includes(att.mimeType))
        .map(att => ({
          inlineData: { mimeType: att.mimeType, data: att.data }
        })),
      { text: msg.content }
    ],
  }));

  const currentParts: Part[] = [];
  if (attachments && attachments.length > 0) {
    attachments
      .filter(att => ALLOWED_MIME_TYPES.includes(att.mimeType))
      .forEach(att => {
        currentParts.push({
          inlineData: {
            mimeType: att.mimeType,
            data: att.data
          }
        });
      });
  }
  
  if (currentMessage) {
    currentParts.push({ text: currentMessage });
  }

  contents.push({
    role: 'user',
    parts: currentParts
  });

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.5,
      },
    });

    let text = "";
    const responseAttachments: Attachment[] = [];

    if (response.candidates && response.candidates[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.text) text += part.text;
        if (part.inlineData) {
          const base64 = part.inlineData.data;
          const mime = part.inlineData.mimeType || 'image/png';
          responseAttachments.push({
            mimeType: mime,
            data: base64,
            previewUrl: `data:${mime};base64,${base64}`
          });
        }
      }
    }
    
    if (!text && response.text) text = response.text;

    return { 
      text: text || "No response generated.", 
      attachments: responseAttachments.length > 0 ? responseAttachments : undefined 
    };
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateSpeech = async (text: string): Promise<string | null> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;
  
  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read this perfectly: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
  } catch (error) {
    console.error("TTS Error:", error);
    return null;
  }
};