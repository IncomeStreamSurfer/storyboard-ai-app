
export interface StoryContext {
  title: string;
  genre: string;
  style: string;
}

export interface Story extends StoryContext {
  id: number;
  previewImageUrl?: string;
}

export interface StoryboardFrame {
  id: number;
  prompt: string;
  imageUrl: string;
  isLoading: boolean;
}

export interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}

export type AppView = 'storyboard' | 'video' | 'chat';

// Fix: Moved AIStudio interface and global window declaration here to serve as a single source of truth and resolve duplicate type errors.
// Fix: The AIStudio interface is now declared globally to avoid module-level conflicts.
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}