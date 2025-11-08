
import React, { useState } from 'react';
import { StoryContext } from '../types';

interface SetupScreenProps {
  onCreate: (context: StoryContext) => void;
  onCancel: () => void;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onCreate, onCancel }) => {
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('');
  const [style, setStyle] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (genre && style) {
      onCreate({ title, genre, style });
    } else {
      alert('Please fill out Genre and Animation Style.');
    }
  };

  return (
    <div className="flex items-center justify-center h-full">
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-xl p-8 animate-fade-in">
        <h2 className="text-3xl font-bold text-center text-white mb-2">Create a New Story</h2>
        <p className="text-center text-gray-400 mb-8">Define the look and feel of your new storyboard.</p>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-300">Title (Optional)</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="e.g., Space Cats Adventure"
            />
          </div>
          <div>
            <label htmlFor="genre" className="block text-sm font-medium text-gray-300">Genre*</label>
            <input
              id="genre"
              type="text"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              required
              className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="e.g., Sci-Fi, Fantasy, Noir"
            />
          </div>
          <div>
            <label htmlFor="style" className="block text-sm font-medium text-gray-300">Animation Style*</label>
            <input
              id="style"
              type="text"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              required
              className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="e.g., Pixar, Studio Ghibli, Anime"
            />
          </div>
          <div className="flex space-x-4">
            <button
                type="button"
                onClick={onCancel}
                className="w-full flex justify-center py-3 px-4 border border-gray-600 rounded-md shadow-sm text-sm font-medium text-white bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 focus:ring-offset-gray-800"
            >
                Cancel
            </button>
            <button
                type="submit"
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-800 transition-transform transform hover:scale-105"
            >
                Start Creating
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SetupScreen;
