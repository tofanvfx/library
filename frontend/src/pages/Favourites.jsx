import { Heart } from 'lucide-react';

export default function Favourites() {
  return (
    <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mb-4">
        <Heart className="w-8 h-8 text-danger" />
      </div>
      <h2 className="text-lg font-medium text-gray-800 mb-2">Favourites</h2>
      <p className="text-sm text-gray-400 text-center max-w-xs">
        Your favourite books collection will show up here. Click the heart icon on any book to add it!
      </p>
    </div>
  );
}
