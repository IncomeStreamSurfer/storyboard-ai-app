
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
            <div className="w-full max-w-lg bg-gray-800 rounded-lg shadow-xl p-8 text-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 text-indigo-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H5v-2H3v-2H1v-4a6 6 0 016-6h4a6 6 0 016 6z" />
                </svg>
                <h2 className="text-2xl font-bold text-white mb-2">API Key Required</h2>
                <p className="text-gray-400 mb-6">
                    To generate videos with Veo, you need to select an API key. This feature may incur costs.
                </p>
                 <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 text-sm mb-6 block">
                    Learn more about billing
                </a>
                <button
                    onClick={handleSelectKey}
                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-800 transition-transform transform hover:scale-105"
                >
                    Select API Key
                </button>
            </div>
        </div>
    );
};

export default ApiKeySelector;
