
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
      <div className="w-full max-w-md bg-elegant-50 rounded-3xl shadow-2xl p-8 border border-elegant-300 animate-fade-in">
        <h2 className="text-3xl font-bold text-center text-elegant-900 mb-2">Create a New Story</h2>
        <p className="text-center text-elegant-600 mb-8">Define the look and feel of your new storyboard.</p>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-elegant-800">Title (Optional)</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 block w-full bg-white border-2 border-elegant-300 rounded-2xl shadow-sm py-3 px-4 text-elegant-900 focus:outline-none focus:ring-2 focus:ring-elegant-500 focus:border-elegant-500 transition-all"
              placeholder="e.g., Space Cats Adventure"
            />
          </div>
          <div>
            <label htmlFor="genre" className="block text-sm font-medium text-elegant-800">Genre*</label>
            <input
              id="genre"
              type="text"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              required
              className="mt-1 block w-full bg-white border-2 border-elegant-300 rounded-2xl shadow-sm py-3 px-4 text-elegant-900 focus:outline-none focus:ring-2 focus:ring-elegant-500 focus:border-elegant-500 transition-all"
              placeholder="e.g., Sci-Fi, Fantasy, Noir"
            />
          </div>
          <div>
            <label htmlFor="style" className="block text-sm font-medium text-elegant-800">Animation Style*</label>
            <input
              id="style"
              type="text"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              required
              className="mt-1 block w-full bg-white border-2 border-elegant-300 rounded-2xl shadow-sm py-3 px-4 text-elegant-900 focus:outline-none focus:ring-2 focus:ring-elegant-500 focus:border-elegant-500 transition-all"
              placeholder="e.g., Pixar, Studio Ghibli, Anime"
            />
          </div>
          <div className="flex space-x-4">
            <button
                type="button"
                onClick={onCancel}
                className="w-full flex justify-center py-3 px-6 border-2 border-elegant-400 rounded-full shadow-sm text-sm font-medium text-elegant-800 bg-white hover:bg-elegant-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-elegant-400 transition-all duration-300"
            >
                Cancel
            </button>
            <button
                type="submit"
                className="w-full flex justify-center py-3 px-6 border border-transparent rounded-full shadow-md text-sm font-medium text-elegant-50 bg-elegant-700 hover:bg-elegant-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-elegant-600 transition-all duration-300 hover:shadow-lg transform hover:scale-105"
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
