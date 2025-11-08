import React, { useRef } from 'react';
import { Story } from '../types';

interface StoryLibraryProps {
    stories: Story[];
    onSelectStory: (id: number) => void;
    onCreateNew: () => void;
    onDeleteStory: (id: number) => void;
    onDownloadStory: (id: number) => void;
    onImportStory: (file: File) => void;
}

const StoryCard: React.FC<{
    story: Story;
    onSelect: () => void;
    onDelete: () => void;
    onDownload: () => void;
}> = ({ story, onSelect, onDelete, onDownload }) => {
    return (
        <div 
            className="bg-gray-800 rounded-lg shadow-lg transition-all duration-200 ease-in-out hover:shadow-indigo-500/30 hover:ring-2 hover:ring-indigo-500 flex flex-col overflow-hidden"
        >
            <div onClick={onSelect} className="flex-grow cursor-pointer">
                <div className="aspect-video bg-gray-700 flex items-center justify-center text-gray-500">
                    {story.previewImageUrl ? (
                        <img src={story.previewImageUrl} alt={story.title || 'Story preview'} className="w-full h-full object-cover" />
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    )}
                </div>
                <div className="p-4">
                    <h3 className="text-lg font-bold text-white truncate">{story.title || 'Untitled Story'}</h3>
                    <p className="text-gray-400 mt-1 text-sm capitalize">{story.genre}</p>
                    <p className="text-xs text-gray-500 mt-2">Style: <span className="font-medium text-gray-400">{story.style}</span></p>
                </div>
            </div>
            
            <div className="p-2 border-t border-gray-700 flex items-center justify-end space-x-2">
                <button 
                    onClick={onDownload}
                    className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-md text-gray-300 bg-gray-700 hover:bg-gray-600 transition-colors"
                    aria-label="Download story"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download
                </button>
                <button 
                    onClick={onDelete}
                    className="p-1.5 bg-gray-700 rounded-full text-gray-400 hover:bg-red-500 hover:text-white transition-colors"
                    aria-label="Delete story"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
};

const CreateStoryCard: React.FC<{ onClick: () => void }> = ({ onClick }) => {
    return (
        <div
            onClick={onClick}
            className="h-full border-2 border-dashed border-gray-600 rounded-lg flex items-center justify-center text-gray-400 cursor-pointer hover:bg-gray-800 hover:border-indigo-500 hover:text-indigo-400 transition-colors"
        >
            <div className="text-center">
                 <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <p className="mt-2 font-semibold">Create New Story</p>
            </div>
        </div>
    );
};

const StoryLibrary: React.FC<StoryLibraryProps> = ({ stories, onSelectStory, onCreateNew, onDeleteStory, onDownloadStory, onImportStory }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            onImportStory(file);
        }
        // Reset the input value to allow importing the same file again
        if(event.target) {
            event.target.value = '';
        }
    };

    return (
        <div className="max-w-7xl mx-auto animate-fade-in">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">Your Story Library</h1>
                <p className="mt-3 max-w-md mx-auto text-lg text-gray-400 sm:text-xl md:mt-5 md:max-w-3xl">
                    Select a project to continue or start a new adventure.
                </p>
            </div>

            <div className="flex justify-center mb-8">
                 <button 
                    onClick={handleImportClick}
                    className="inline-flex items-center px-4 py-2 border border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-300 bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                    Import Story
                </button>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".json"
                />
            </div>

            {stories.length === 0 ? (
                 <div className="text-center text-gray-500 py-10">
                    <p className="text-lg">Your library is empty.</p>
                    <button 
                        onClick={onCreateNew}
                        className="mt-4 inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        Create Your First Story
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    <CreateStoryCard onClick={onCreateNew} />
                    {stories.map(story => (
                        <StoryCard 
                            key={story.id} 
                            story={story}
                            onSelect={() => onSelectStory(story.id)}
                            onDelete={() => onDeleteStory(story.id)}
                            onDownload={() => onDownloadStory(story.id)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default StoryLibrary;