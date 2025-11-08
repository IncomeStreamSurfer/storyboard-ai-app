
import React from 'react';

interface ApiKeySelectorProps {
    onKeySelected: () => void;
}

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onKeySelected }) => {
    
    const handleSelectKey = async () => {
        if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
            await window.aistudio.openSelectKey();
            // Assume selection is successful and let the parent component re-check.
            onKeySelected();
        } else {
            alert('API key selection module is not available.');
        }
    };

    return (
        <div className="flex items-center justify-center h-full">
            <div className="w-full max-w-lg bg-elegant-50 rounded-3xl shadow-2xl p-8 text-center border border-elegant-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 text-elegant-700 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H5v-2H3v-2H1v-4a6 6 0 016-6h4a6 6 0 016 6z" />
                </svg>
                <h2 className="text-2xl font-bold text-elegant-900 mb-2">API Key Required</h2>
                <p className="text-elegant-700 mb-6">
                    To generate videos with Veo, you need to select an API key. This feature may incur costs.
                </p>
                 <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-elegant-700 hover:text-elegant-800 underline text-sm mb-6 block">
                    Learn more about billing
                </a>
                <button
                    onClick={handleSelectKey}
                    className="w-full flex justify-center py-3 px-6 border border-transparent rounded-full shadow-lg text-sm font-medium text-elegant-50 bg-elegant-700 hover:bg-elegant-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-elegant-600 transition-all duration-300 hover:shadow-xl transform hover:scale-105"
                >
                    Select API Key
                </button>
            </div>
        </div>
    );
};

export default ApiKeySelector;
