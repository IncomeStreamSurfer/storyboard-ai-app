
import { GoogleGenAI, Chat } from "@google/genai";
import { StoryContext, StoryboardFrame } from '../types';

const getAiClient = () => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateImage = async (prompt: string, context: StoryContext, existingFrames: StoryboardFrame[]): Promise<string> => {
  const ai = getAiClient();

  const fullPrompt = `
    Generate an image for a storyboard with the following context:
    - Title: ${context.title || 'N/A'}
    - Genre: ${context.genre}
    - Animation Style: ${context.style}
    ${existingFrames.length > 0 ? `- Previous frame prompt: "${existingFrames[existingFrames.length - 1].prompt}"` : ''}
    
    The current frame description is: "${prompt}".

    Maintain a consistent visual style and theme based on the provided genre and animation style. The new image should logically follow the previous frame if one exists.
  `;

  const response = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt: fullPrompt,
    config: {
      numberOfImages: 1,
      outputMimeType: 'image/jpeg',
      aspectRatio: '16:9',
    },
  });

  if (!response.generatedImages || response.generatedImages.length === 0) {
    throw new Error('Image generation failed, no images returned.');
  }

  const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
  return `data:image/jpeg;base64,${base64ImageBytes}`;
};

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const generateVideo = async (prompt: string, imageFile: File, aspectRatio: '16:9' | '9:16'): Promise<string> => {
  // A new client must be created to ensure the latest API key is used
  const ai = getAiClient();
  const imagePart = await fileToGenerativePart(imageFile);

  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt || 'Animate this image.',
    image: {
        imageBytes: imagePart.inlineData.data,
        mimeType: imagePart.inlineData.mimeType,
    },
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: aspectRatio,
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  if (!operation.response?.generatedVideos?.[0]?.video?.uri) {
    throw new Error('Video generation operation completed but no video URI was found.');
  }

  const downloadLink = operation.response.generatedVideos[0].video.uri;
  // The response.body contains the MP4 bytes. You must append an API key when fetching from the download link.
  const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  if (!videoResponse.ok) {
    throw new Error('Failed to download the generated video.');
  }
  const videoBlob = await videoResponse.blob();
  return URL.createObjectURL(videoBlob);
};

export const createChatSession = async (): Promise<Chat> => {
    const ai = getAiClient();
    const chat: Chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: 'You are a helpful assistant for storyboard artists. Provide creative ideas, answer questions about filmmaking, and help with storytelling.',
        },
    });
    return chat;
};
