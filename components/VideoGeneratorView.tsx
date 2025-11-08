
import React, { useState } from 'react';
import LoadingSpinner from './LoadingSpinner';

interface VideoGeneratorViewProps {
    onGenerateVideo: (prompt: string, imageFile: File, aspectRatio: '16:9' | '9:16') => Promise<string | undefined>;
}

const loadingMessages = [
    "Warming up the digital cameras...",
    "Choreographing pixel movements...",
    "Rendering the director's cut...",
    "Applying special effects...",
    "Just a moment, action is about to start...",
    "The digital film is developing...",
];

const VideoGeneratorView: React.FC<VideoGeneratorViewProps> = ({ onGenerateVideo }) => {
    const [prompt, setPrompt] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
    const [isLoading, setIsLoading] = useState(false);
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
    const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
    
    React.useEffect(() => {
        let interval: number;
        if (isLoading) {
            interval = window.setInterval(() => {
                setLoadingMessage(prev => {
                    const currentIndex = loadingMessages.indexOf(prev);
                    const nextIndex = (currentIndex + 1) % loadingMessages.length;
                    return loadingMessages[nextIndex];
                });
            }, 3000);
        }
        return () => clearInterval(interval);
    }, [isLoading]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
            setGeneratedVideoUrl(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!imageFile) {
            alert('Please upload an image.');
            return;
        }
        setIsLoading(true);
        setGeneratedVideoUrl(null);
        try {
            const url = await onGenerateVideo(prompt, imageFile, aspectRatio);
            if (url) {
              setGeneratedVideoUrl(url);
            }
        } catch (error) {
            // Error is handled in App.tsx, just need to stop loading here
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-4">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold">AI Video Generator</h2>
                <p className="text-gray-400 mt-2">Bring your images to life. Upload a starting frame, add a prompt, and generate a video.</p>
            </div>

            <div className="bg-gray-800 p-8 rounded-lg shadow-xl">
                {!isLoading && !generatedVideoUrl && (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">1. Upload Starting Image*</label>
                            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md">
                                <div className="space-y-1 text-center">
                                    {imagePreview ? (
                                        <img src={imagePreview} alt="Preview" className="mx-auto h-48 w-auto rounded-md" />
                                    ) : (
                                        <svg className="mx-auto h-12 w-12 text-gray-500" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                                            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                    <div className="flex text-sm text-gray-400">
                                        <label htmlFor="file-upload" className="relative cursor-pointer bg-gray-700 rounded-md font-medium text-indigo-400 hover:text-indigo-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-gray-800 focus-within:ring-indigo-500 px-2">
                                            <span>Upload a file</span>
                                            <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*" />
                                        </label>
                                        <p className="pl-1">or drag and drop</p>
                                    </div>
                                    <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="prompt" className="block text-sm font-medium text-gray-300">2. Prompt (Optional)</label>
                            <textarea
                                id="prompt"
                                rows={3}
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="e.g., A gentle breeze rustles the leaves, the sun sets in the background."
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300">3. Aspect Ratio</label>
                            <div className="mt-2 flex space-x-4">
                                <label className="flex items-center">
                                    <input type="radio" name="aspect-ratio" value="16:9" checked={aspectRatio === '16:9'} onChange={() => setAspectRatio('16:9')} className="form-radio h-4 w-4 text-indigo-600 bg-gray-700 border-gray-600 focus:ring-indigo-500"/>
                                    <span className="ml-2 text-sm text-gray-300">16:9 (Landscape)</span>
                                </label>
                                <label className="flex items-center">
                                    <input type="radio" name="aspect-ratio" value="9:16" checked={aspectRatio === '9:16'} onChange={() => setAspectRatio('9:16')} className="form-radio h-4 w-4 text-indigo-600 bg-gray-700 border-gray-600 focus:ring-indigo-500"/>
                                    <span className="ml-2 text-sm text-gray-300">9:16 (Portrait)</span>
                                </label>
                            </div>
                        </div>
                        <button type="submit" disabled={!imageFile} className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-500 disabled:cursor-not-allowed">
                            Generate Video
                        </button>
                    </form>
                )}

                {isLoading && (
                    <div className="text-center py-10">
                        <LoadingSpinner />
                        <p className="mt-4 text-lg text-gray-300">{loadingMessage}</p>
                        <p className="text-sm text-gray-500 mt-2">Video generation can take a few minutes. Please be patient.</p>
                    </div>
                )}
                
                {generatedVideoUrl && !isLoading && (
                    <div className="text-center">
                        <h3 className="text-2xl font-bold mb-4">Your Video is Ready!</h3>
                        <video controls src={generatedVideoUrl} className="w-full rounded-lg shadow-lg mx-auto" style={{aspectRatio: aspectRatio.replace(':', '/')}}></video>
                        <button onClick={() => { setGeneratedVideoUrl(null); setImageFile(null); setImagePreview(null); setPrompt('') }} className="mt-6 inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                            Create Another Video
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VideoGeneratorView;
