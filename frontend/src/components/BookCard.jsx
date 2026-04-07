import { Star } from 'lucide-react';
import useBookStore from '../stores/bookStore';
import useUIStore from '../stores/uiStore';

export default function BookCard({ book }) {
  const { setSelectedBook, selectedBook } = useBookStore();
  const { openMobilePanel } = useUIStore();
  const isAvailable = book.available_copies > 0;
  const isSelected = selectedBook?.id === book.id;

  const handleClick = () => {
    setSelectedBook(book);
    // On mobile, open the bottom sheet panel
    if (window.innerWidth < 1280) {
      openMobilePanel();
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`
        group cursor-pointer bg-white rounded-xl overflow-hidden
        shadow-[0_1px_4px_rgba(0,0,0,0.07)] hover:shadow-md
        transition-all duration-200 hover:-translate-y-0.5
        ${isSelected ? 'ring-2 ring-primary' : ''}
      `}
    >
      {/* Cover Image */}
      <div className="relative aspect-[2/3] overflow-hidden bg-gray-100">
        <img
          src={book.cover_url}
          alt={book.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            e.target.src = `https://placehold.co/200x300/1E88E5/ffffff?text=${encodeURIComponent(book.title.slice(0, 8))}`;
          }}
        />

        {/* Availability dot (top-right) */}
        <div className="absolute top-2 right-2">
          <div
            className={`w-3 h-3 rounded-full border-2 border-white shadow-sm ${
              isAvailable ? 'bg-success' : 'bg-danger'
            }`}
          />
        </div>

        {/* Rating badge (bottom-left) */}
        {book.rating_avg > 0 && (
          <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/60 backdrop-blur-sm text-white text-[11px] px-1.5 py-0.5 rounded-md">
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            <span className="font-medium">{book.rating_avg.toFixed(1)}</span>
          </div>
        )}

        {/* Hover overlay with Request button */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
          <span className="px-4 py-1.5 bg-primary text-white text-xs font-medium rounded-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-200">
            View Details
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="text-[13px] font-medium text-gray-800 leading-tight line-clamp-2 min-h-[2.5em]">
          {book.title}
        </h3>
        <p className="text-xs text-gray-400 mt-1 truncate">{book.author}</p>
      </div>
    </div>
  );
}
