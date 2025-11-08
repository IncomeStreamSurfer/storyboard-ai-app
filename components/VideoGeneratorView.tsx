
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
                <h2 className="text-3xl font-bold text-elegant-900">AI Video Generator</h2>
                <p className="text-elegant-700 mt-2">Bring your images to life. Upload a starting frame, add a prompt, and generate a video.</p>
            </div>

            <div className="bg-elegant-50 p-8 rounded-3xl shadow-2xl border border-elegant-300">
                {!isLoading && !generatedVideoUrl && (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-elegant-800 mb-2">1. Upload Starting Image*</label>
                            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-elegant-400 border-dashed rounded-3xl bg-white hover:bg-elegant-100 transition-colors">
                                <div className="space-y-1 text-center">
                                    {imagePreview ? (
                                        <img src={imagePreview} alt="Preview" className="mx-auto h-48 w-auto rounded-2xl shadow-md" />
                                    ) : (
                                        <svg className="mx-auto h-12 w-12 text-elegant-500" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                                            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                    <div className="flex text-sm text-elegant-700">
                                        <label htmlFor="file-upload" className="relative cursor-pointer bg-elegant-200 rounded-full font-medium text-elegant-800 hover:bg-elegant-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-elegant-500 px-3 py-1 transition-all">
                                            <span>Upload a file</span>
                                            <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*" />
                                        </label>
                                        <p className="pl-1">or drag and drop</p>
                                    </div>
                                    <p className="text-xs text-elegant-600">PNG, JPG, GIF up to 10MB</p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="prompt" className="block text-sm font-medium text-elegant-800">2. Prompt (Optional)</label>
                            <textarea
                                id="prompt"
                                rows={3}
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                className="mt-1 block w-full bg-white border-2 border-elegant-300 rounded-2xl shadow-sm py-3 px-4 text-elegant-900 focus:outline-none focus:ring-2 focus:ring-elegant-500 focus:border-elegant-500 transition-all"
                                placeholder="e.g., A gentle breeze rustles the leaves, the sun sets in the background."
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-elegant-800">3. Aspect Ratio</label>
                            <div className="mt-2 flex space-x-4">
                                <label className="flex items-center cursor-pointer">
                                    <input type="radio" name="aspect-ratio" value="16:9" checked={aspectRatio === '16:9'} onChange={() => setAspectRatio('16:9')} className="form-radio h-4 w-4 text-elegant-700 bg-white border-elegant-400 focus:ring-elegant-500"/>
                                    <span className="ml-2 text-sm text-elegant-800">16:9 (Landscape)</span>
                                </label>
                                <label className="flex items-center cursor-pointer">
                                    <input type="radio" name="aspect-ratio" value="9:16" checked={aspectRatio === '9:16'} onChange={() => setAspectRatio('9:16')} className="form-radio h-4 w-4 text-elegant-700 bg-white border-elegant-400 focus:ring-elegant-500"/>
                                    <span className="ml-2 text-sm text-elegant-800">9:16 (Portrait)</span>
                                </label>
                            </div>
                        </div>
                        <button type="submit" disabled={!imageFile} className="w-full flex justify-center py-4 px-6 border border-transparent rounded-full shadow-lg text-sm font-medium text-elegant-50 bg-elegant-700 hover:bg-elegant-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-elegant-600 disabled:bg-elegant-400 disabled:cursor-not-allowed transition-all duration-300 hover:shadow-xl transform hover:scale-105">
                            Generate Video
                        </button>
                    </form>
                )}

                {isLoading && (
                    <div className="text-center py-10">
                        <LoadingSpinner />
                        <p className="mt-4 text-lg text-elegant-800">{loadingMessage}</p>
                        <p className="text-sm text-elegant-600 mt-2">Video generation can take a few minutes. Please be patient.</p>
                    </div>
                )}

                {generatedVideoUrl && !isLoading && (
                    <div className="text-center">
                        <h3 className="text-2xl font-bold mb-4 text-elegant-900">Your Video is Ready!</h3>
                        <video controls src={generatedVideoUrl} className="w-full rounded-3xl shadow-2xl mx-auto border border-elegant-300" style={{aspectRatio: aspectRatio.replace(':', '/')}}></video>
                        <button onClick={() => { setGeneratedVideoUrl(null); setImageFile(null); setImagePreview(null); setPrompt('') }} className="mt-6 inline-flex items-center px-8 py-3 border border-transparent text-sm font-medium rounded-full shadow-lg text-elegant-50 bg-elegant-700 hover:bg-elegant-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-elegant-600 transition-all duration-300 hover:shadow-xl transform hover:scale-105">
                            Create Another Video
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VideoGeneratorView;
