import { BookOpen } from 'lucide-react';

export default function MyLibrary() {
  return (
    <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
        <BookOpen className="w-8 h-8 text-primary" />
      </div>
      <h2 className="text-lg font-medium text-gray-800 mb-2">My Library</h2>
      <p className="text-sm text-gray-400 text-center max-w-xs">
        Books you've borrowed will appear here. Start exploring and request your first book!
      </p>
    </div>
  );
}
