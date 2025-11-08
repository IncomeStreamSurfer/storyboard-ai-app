import React, { useState, useEffect, useCallback } from 'react';
import { Story, StoryContext, StoryboardFrame, AppView, ChatMessage } from './types';
import { generateImage, generateVideo, createChatSession } from './services/geminiService';
import * as dbService from './services/dbService';
import Header from './components/Header';
import SetupScreen from './components/SetupScreen';
import StoryboardView from './components/StoryboardView';
import VideoGeneratorView from './components/VideoGeneratorView';
import ApiKeySelector from './components/ApiKeySelector';
import Chatbot from './components/Chatbot';
import LoadingSpinner from './components/LoadingSpinner';
import StoryLibrary from './components/StoryLibrary';

// This is a mock of the Chat type from the service to avoid circular dependencies
// A real implementation might use a shared type definition.
interface MockChat {
    sendMessageStream: (params: { message: string }) => Promise<AsyncGenerator<any, void, unknown>>;
}

const App: React.FC = () => {
  const [stories, setStories] = useState<Story[]>([]);
  const [currentStoryId, setCurrentStoryId] = useState<number | null>(null);
  const [frames, setFrames] = useState<StoryboardFrame[]>([]);
  const [activeView, setActiveView] = useState<AppView>('storyboard');
  const [isKeyRequired, setIsKeyRequired] = useState(false);
  const [isKeySelected, setIsKeySelected] = useState(false);
  const [chatSession, setChatSession] = useState<MockChat | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isDbLoading, setIsDbLoading] = useState(true);
  const [isCreatingStory, setIsCreatingStory] = useState(false);

  const currentStory = stories.find(s => s.id === currentStoryId) || null;

  const checkApiKey = useCallback(async () => {
    if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setIsKeySelected(hasKey);
    }
    setIsKeyRequired(true); // Assume it's required until proven otherwise
  }, []);

  const loadStories = useCallback(async () => {
    const allStories = await dbService.getStories();
    setStories(allStories);
  }, []);


  useEffect(() => {
    const initializeApp = async () => {
      setIsDbLoading(true);
      await dbService.init();
      await loadStories();
      setIsDbLoading(false);
    };

    initializeApp();
    checkApiKey();
  }, [checkApiKey, loadStories]);
  
  useEffect(() => {
    const initializeChat = async () => {
        try {
            const session = await createChatSession();
            setChatSession(session);
            setChatMessages([{ sender: 'bot', text: 'Hello! How can I help you today?' }]);
        } catch (error) {
            console.error('Failed to initialize chat session:', error);
            setChatMessages([{ sender: 'bot', text: 'Sorry, I am unable to connect right now.' }]);
        }
    };
    initializeChat();
  }, []);

  const handleCreateStory = async (context: StoryContext) => {
    const newStoryId = await dbService.createStory(context);
    await loadStories();
    setIsCreatingStory(false);
    await handleSelectStory(newStoryId);
  };
  
  const handleSelectStory = async (storyId: number) => {
      setCurrentStoryId(storyId);
      const initialFrames = await dbService.getFrames(storyId);
      setFrames(initialFrames.map(f => ({...f, isLoading: false})));
  };

  const handleDeleteStory = async (storyId: number) => {
    if (window.confirm("Are you sure you want to delete this story and all its frames? This action cannot be undone.")) {
      await dbService.deleteStory(storyId);
      await loadStories();
    }
  };

  const handleAddFrame = async (prompt: string) => {
    if (!currentStory) return;
    const isFirstFrame = frames.length === 0;
    const tempId = Date.now();
    const newFrame: StoryboardFrame = { id: tempId, prompt, imageUrl: '', isLoading: true };
    setFrames(prev => [...prev, newFrame]);

    try {
      const imageUrl = await generateImage(prompt, currentStory, frames.filter(f => f.id !== tempId));
      const savedFrame = await dbService.addFrame(currentStory.id, { prompt, imageUrl });

      setFrames(prev => prev.map(f => f.id === tempId ? { ...savedFrame, isLoading: false } : f));
      
      if (isFirstFrame) {
        await loadStories();
      }
    } catch (error) {
      console.error('Failed to generate image:', error);
      setFrames(prev => prev.filter(f => f.id !== tempId));
      alert(`Error generating image: ${error instanceof Error ? error.message : String(error)}`);
    }
  };
  
  const handleGoToLibrary = () => {
    setCurrentStoryId(null);
    setFrames([]);
  };

  const handleSaveStory = async () => {
    if (!currentStory) {
      alert("No story is currently selected.");
      return;
    }

    const storyData = {
      context: { title: currentStory.title, genre: currentStory.genre, style: currentStory.style },
      frames: frames.map(({id, isLoading, ...rest}) => rest), // remove runtime properties
    };

    const blob = new Blob([JSON.stringify(storyData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const titleSlug = currentStory.title?.toLowerCase().replace(/\s+/g, '-') || 'storyboard';
    link.download = `${titleSlug}.story.json`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadStory = async (storyId: number) => {
    const storyToDownload = stories.find(s => s.id === storyId);
    if (!storyToDownload) {
      alert("Story not found.");
      return;
    }

    const storyFrames = await dbService.getFrames(storyId);

    const storyData = {
      context: { title: storyToDownload.title, genre: storyToDownload.genre, style: storyToDownload.style },
      frames: storyFrames.map(({id, ...rest}) => rest), // remove id
    };

    const blob = new Blob([JSON.stringify(storyData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const titleSlug = storyToDownload.title?.toLowerCase().replace(/\s+/g, '-') || 'storyboard';
    link.download = `${titleSlug}.story.json`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportStory = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async (event) => {
        try {
            const result = event.target?.result;
            if (typeof result !== 'string') {
                throw new Error("Failed to read file.");
            }
            const data = JSON.parse(result);
            
            // Basic validation
            if (!data.context || !data.context.genre || !data.context.style || !Array.isArray(data.frames)) {
                throw new Error("Invalid story file format.");
            }

            const { context, frames: importedFrames } = data;
            const newStoryId = await dbService.createStory(context);

            for (const frame of importedFrames) {
                // More validation
                if (frame.prompt && frame.imageUrl) {
                    await dbService.addFrame(newStoryId, { prompt: frame.prompt, imageUrl: frame.imageUrl });
                }
            }

            await loadStories();
            alert(`Story "${context.title || 'Untitled'}" imported successfully!`);

        } catch (error) {
            console.error("Failed to import story:", error);
            alert(`Error importing story: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    };
    reader.onerror = () => {
        alert("Failed to read the file.");
    };
    reader.readAsText(file);
  };
  
  const handleGenerateVideo = async (prompt: string, imageFile: File, aspectRatio: '16:9' | '9:16') => {
      if (!isKeySelected) {
          alert('Please select an API key to generate videos.');
          return;
      }
      try {
          const videoUrl = await generateVideo(prompt, imageFile, aspectRatio);
          return videoUrl;
      } catch (error) {
          console.error('Video generation failed:', error);
          if (error instanceof Error && error.message.includes('Requested entity was not found')) {
              alert('API Key error. Please re-select your API key.');
              setIsKeySelected(false);
          } else {
              alert(`An error occurred during video generation: ${error instanceof Error ? error.message : 'Unknown error'}`);
          }
          throw error;
      }
  };
  
  const handleSendChatMessage = async (message: string) => {
    if (!chatSession) return;
    setChatMessages(prev => [...prev, { sender: 'user', text: message }]);

    try {
      const stream = await chatSession.sendMessageStream({ message });
      let fullResponse = '';
      setChatMessages(prev => [...prev, { sender: 'bot', text: '...' }]);

      for await (const chunk of stream) {
        fullResponse += chunk.text;
        setChatMessages(prev => {
            const lastMessage = prev[prev.length - 1];
            if (lastMessage.sender === 'bot') {
                return [...prev.slice(0, -1), { sender: 'bot', text: fullResponse }];
            }
            return prev;
        });
      }
    } catch (error) {
        console.error('Chat error:', error);
        setChatMessages(prev => [...prev.slice(0, -1), { sender: 'bot', text: 'Sorry, I encountered an error.' }]);
    }
  };


  const renderContent = () => {
    if (isDbLoading) {
      return (
        <div className="flex items-center justify-center h-full">
          <LoadingSpinner />
        </div>
      );
    }
    
    if (isCreatingStory) {
        return <SetupScreen onCreate={handleCreateStory} onCancel={() => setIsCreatingStory(false)} />;
    }

    if (!currentStory) {
        return <StoryLibrary 
                    stories={stories}
                    onSelectStory={handleSelectStory}
                    onCreateNew={() => setIsCreatingStory(true)}
                    onDeleteStory={handleDeleteStory}
                    onDownloadStory={handleDownloadStory}
                    onImportStory={handleImportStory}
                />;
    }

    if (activeView === 'storyboard') {
      return <StoryboardView context={currentStory} frames={frames} onAddFrame={handleAddFrame} />;
    }
    if (activeView === 'video') {
       if (isKeyRequired && !isKeySelected) {
            return <ApiKeySelector onKeySelected={() => setIsKeySelected(true)} />;
       }
       return <VideoGeneratorView onGenerateVideo={handleGenerateVideo} />;
    }
    return null; // Should not happen
  };

  return (
    <div className="min-h-screen bg-elegant-100 text-elegant-900 flex flex-col">
      {currentStory && (
        <Header
            activeView={activeView}
            setActiveView={setActiveView}
            onGoToLibrary={handleGoToLibrary}
            onSaveStory={handleSaveStory}
        />
      )}
      <main className="flex-grow p-4 md:p-8">
        {renderContent()}
      </main>
      <Chatbot
        isOpen={isChatOpen}
        onToggle={() => setIsChatOpen(!isChatOpen)}
        messages={chatMessages}
        onSendMessage={handleSendChatMessage}
      />
    </div>
  );
};

export default App;