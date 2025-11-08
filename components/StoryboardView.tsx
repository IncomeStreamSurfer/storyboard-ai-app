import React, { useState, useRef, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { StoryContext, StoryboardFrame } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface StoryboardViewProps {
  context: StoryContext;
  frames: StoryboardFrame[];
  onAddFrame: (prompt: string) => void;
}

const Frame: React.FC<{ frame: StoryboardFrame; index: number }> = ({ frame, index }) => (
    <div className="bg-elegant-50 rounded-3xl overflow-hidden shadow-lg flex flex-col animate-fade-in border border-elegant-300 hover:shadow-2xl transition-all duration-300">
        <div className="relative w-full aspect-video bg-elegant-200 flex items-center justify-center">
            {frame.isLoading ? (
                <LoadingSpinner />
            ) : (
                <img src={frame.imageUrl} alt={frame.prompt} className="w-full h-full object-cover" crossOrigin="anonymous" />
            )}
            <div className="absolute top-2 left-2 bg-elegant-900 bg-opacity-80 text-elegant-50 text-xs font-bold px-3 py-1.5 rounded-full">
                Frame {index + 1}
            </div>
        </div>
        <div className="p-4 flex-grow">
            <p className="text-elegant-800 text-sm">{frame.prompt}</p>
        </div>
    </div>
);

const StoryboardView: React.FC<StoryboardViewProps> = ({ context, frames, onAddFrame }) => {
  const [prompt, setPrompt] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const endOfFramesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfFramesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [frames]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isAdding) return;
    setIsAdding(true);
    await onAddFrame(prompt);
    setPrompt('');
    setIsAdding(false);
  };

  const handleDownloadPdf = async () => {
    if (frames.length === 0 || isDownloading) return;
    setIsDownloading(true);

    try {
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'pt',
            format: 'a4'
        });

        const A4_WIDTH = 595.28;
        const A4_HEIGHT = 841.89;
        const MARGIN = 40;
        const USABLE_WIDTH = A4_WIDTH - MARGIN * 2;
        const USABLE_HEIGHT = A4_HEIGHT - MARGIN * 2;

        const FRAMES_PER_PAGE = 6;
        const COLS = 2;
        const ROWS = 3;
        const FRAME_GAP = 20;

        const FRAME_WIDTH = (USABLE_WIDTH - FRAME_GAP * (COLS - 1)) / COLS;
        const FRAME_ASPECT_RATIO = 16 / 9;
        const FRAME_IMAGE_HEIGHT = FRAME_WIDTH / FRAME_ASPECT_RATIO;
        const FRAME_TEXT_HEIGHT = 50;
        const FRAME_TOTAL_HEIGHT = FRAME_IMAGE_HEIGHT + FRAME_TEXT_HEIGHT;

        const addHeader = (pageNumber: number) => {
            doc.setFontSize(18);
            doc.setFont('helvetica', 'bold');
            doc.text(context.title || 'Storyboard', A4_WIDTH / 2, MARGIN, { align: 'center' });

            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.text(`Genre: ${context.genre} | Style: ${context.style}`, A4_WIDTH / 2, MARGIN + 20, { align: 'center' });
            
            doc.setFontSize(8);
            doc.text(`Page ${pageNumber}`, A4_WIDTH - MARGIN, A4_HEIGHT - (MARGIN/2), { align: 'right' });
        };
        
        let pageCount = 1;
        addHeader(pageCount);

        for (let i = 0; i < frames.length; i++) {
            const frame = frames[i];
            const frameIndexOnPage = i % FRAMES_PER_PAGE;

            if (i > 0 && frameIndexOnPage === 0) {
                doc.addPage();
                pageCount++;
                addHeader(pageCount);
            }

            const row = Math.floor(frameIndexOnPage / COLS);
            const col = frameIndexOnPage % COLS;

            const x = MARGIN + col * (FRAME_WIDTH + FRAME_GAP);
            const y = MARGIN + 40 + row * (FRAME_TOTAL_HEIGHT + FRAME_GAP);

            if (frame.imageUrl && !frame.isLoading) {
                 try {
                    const img = new Image();
                    img.crossOrigin = "anonymous";
                    img.src = frame.imageUrl;
                    await new Promise(resolve => img.onload = resolve);
                    doc.addImage(img, 'JPEG', x, y, FRAME_WIDTH, FRAME_IMAGE_HEIGHT);
                 } catch (e) {
                     doc.setFillColor(230,230,230);
                     doc.rect(x,y,FRAME_WIDTH, FRAME_IMAGE_HEIGHT, 'F');
                     doc.text("Image failed to load", x + FRAME_WIDTH/2, y + FRAME_IMAGE_HEIGHT/2, {align: 'center'});
                 }
            }
            
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            const splitPrompt = doc.splitTextToSize(`Frame ${i + 1}: ${frame.prompt}`, FRAME_WIDTH);
            doc.text(splitPrompt, x, y + FRAME_IMAGE_HEIGHT + 15);
        }

        const titleSlug = context.title?.toLowerCase().replace(/\s+/g, '-') || 'storyboard';
        doc.save(`${titleSlug}.pdf`);

    } catch (error) {
        console.error("Failed to generate PDF:", error);
        alert("An error occurred while generating the PDF. Please check the console for details.");
    } finally {
        setIsDownloading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-7xl mx-auto">
        <div className="text-center mb-6 relative">
            <h2 className="text-3xl font-bold text-elegant-900">{context.title || 'My Storyboard'}</h2>
            <p className="text-elegant-700">{context.genre} | {context.style}</p>
            {frames.length > 0 && (
                 <button
                    onClick={handleDownloadPdf}
                    disabled={isDownloading}
                    className="absolute top-0 right-0 inline-flex items-center px-6 py-2.5 border border-transparent text-sm font-medium rounded-full shadow-md text-elegant-50 bg-elegant-700 hover:bg-elegant-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-elegant-600 disabled:bg-elegant-400 disabled:cursor-not-allowed transition-all duration-300 hover:shadow-lg"
                >
                    {isDownloading ? <LoadingSpinner /> : 'Download PDF'}
                </button>
            )}
        </div>

        <div className="flex-grow overflow-y-auto pr-2">
            {frames.length === 0 && !isAdding && (
                 <div className="text-center text-elegant-600 py-10">
                    <p>Your storyboard is empty.</p>
                    <p>Add your first frame below!</p>
                </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {frames.map((frame, index) => (
                    <Frame key={frame.id} frame={frame} index={index} />
                ))}
            </div>
             <div ref={endOfFramesRef} />
        </div>

        <div className="mt-6 pt-4 border-t border-elegant-300">
            <form onSubmit={handleSubmit} className="flex gap-4">
                <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Enter a prompt for the next frame..."
                    className="flex-grow bg-white border-2 border-elegant-300 rounded-full shadow-sm py-3 px-5 text-elegant-900 placeholder-elegant-500 focus:outline-none focus:ring-2 focus:ring-elegant-500 focus:border-elegant-500 transition-all"
                    disabled={isAdding}
                />
                <button
                    type="submit"
                    disabled={isAdding || !prompt.trim()}
                    className="inline-flex items-center px-8 py-3 border border-transparent text-sm font-medium rounded-full shadow-md text-elegant-50 bg-elegant-700 hover:bg-elegant-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-elegant-600 disabled:bg-elegant-400 disabled:cursor-not-allowed transition-all duration-300 hover:shadow-lg transform hover:scale-105"
                >
                    {isAdding ? <LoadingSpinner /> : 'Add Frame'}
                </button>
            </form>
        </div>
    </div>
  );
};

export default StoryboardView;