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
            className="bg-elegant-50 rounded-3xl shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:ring-2 hover:ring-elegant-400 flex flex-col overflow-hidden border border-elegant-300"
        >
            <div onClick={onSelect} className="flex-grow cursor-pointer">
                <div className="aspect-video bg-elegant-200 flex items-center justify-center text-elegant-400">
                    {story.previewImageUrl ? (
                        <img src={story.previewImageUrl} alt={story.title || 'Story preview'} className="w-full h-full object-cover" />
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    )}
                </div>
                <div className="p-4">
                    <h3 className="text-lg font-bold text-elegant-900 truncate">{story.title || 'Untitled Story'}</h3>
                    <p className="text-elegant-700 mt-1 text-sm capitalize">{story.genre}</p>
                    <p className="text-xs text-elegant-600 mt-2">Style: <span className="font-medium text-elegant-800">{story.style}</span></p>
                </div>
            </div>

            <div className="p-2 border-t border-elegant-300 flex items-center justify-end space-x-2">
                <button
                    onClick={onDownload}
                    className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-full text-elegant-800 bg-elegant-200 hover:bg-elegant-300 transition-all duration-300 shadow-sm hover:shadow-md"
                    aria-label="Download story"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download
                </button>
                <button
                    onClick={onDelete}
                    className="p-1.5 bg-elegant-200 rounded-full text-elegant-700 hover:bg-red-100 hover:text-red-600 transition-all duration-300"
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
            className="h-full border-2 border-dashed border-elegant-400 rounded-3xl flex items-center justify-center text-elegant-600 cursor-pointer hover:bg-elegant-200 hover:border-elegant-600 hover:text-elegant-800 transition-all duration-300 shadow-sm hover:shadow-lg"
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
                <h1 className="text-4xl font-extrabold tracking-tight text-elegant-900 sm:text-5xl md:text-6xl">Your Story Library</h1>
                <p className="mt-3 max-w-md mx-auto text-lg text-elegant-700 sm:text-xl md:mt-5 md:max-w-3xl">
                    Select a project to continue or start a new adventure.
                </p>
            </div>

            <div className="flex justify-center mb-8">
                 <button
                    onClick={handleImportClick}
                    className="inline-flex items-center px-6 py-3 border-2 border-elegant-400 text-sm font-medium rounded-full shadow-md text-elegant-800 bg-elegant-50 hover:bg-elegant-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-elegant-500 transition-all duration-300 hover:shadow-lg"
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
                 <div className="text-center text-elegant-700 py-10">
                    <p className="text-lg">Your library is empty.</p>
                    <button
                        onClick={onCreateNew}
                        className="mt-4 inline-flex items-center px-8 py-4 border border-transparent text-base font-medium rounded-full shadow-lg text-elegant-50 bg-elegant-700 hover:bg-elegant-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-elegant-600 transition-all duration-300 hover:shadow-xl transform hover:scale-105"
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