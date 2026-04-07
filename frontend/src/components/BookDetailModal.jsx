import { useNavigate } from 'react-router-dom';
import { Star, BookOpen, X } from 'lucide-react';
import useBookStore from '../stores/bookStore';
import useAuthStore from '../stores/authStore';
import { requestsAPI } from '../api';
import toast from 'react-hot-toast';

export default function BookDetailModal() {
  const { selectedBook, clearSelectedBook } = useBookStore();
  const { token } = useAuthStore();
  const navigate = useNavigate();

  if (!selectedBook) return null;

  const book = selectedBook;
  const isAvailable = book.available_copies > 0;

  const handleRequest = async () => {
    if (!token) {
      clearSelectedBook();
      navigate(`/login?redirect=/&book=${book.id}`);
      return;
    }
    try {
      await requestsAPI.create(book.id);
      toast.success('Book requested successfully!');
      clearSelectedBook();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to request book');
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`w-4 h-4 ${
            i < fullStars ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
          }`}
        />
      );
    }
    return stars;
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      onClick={clearSelectedBook}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      {/* Modal */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up"
      >
        {/* Close button */}
        <button
          onClick={clearSelectedBook}
          className="absolute top-4 right-4 z-10 p-1.5 rounded-full bg-white/80 backdrop-blur-sm hover:bg-gray-100 transition-colors shadow-sm"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>

        {/* Cover image header */}
        <div className="relative bg-gradient-to-br from-navy to-navy-light p-8 rounded-t-2xl flex justify-center">
          <div className="w-36 h-52 bg-white rounded-xl shadow-lg overflow-hidden">
            <img
              src={book.cover_url}
              alt={book.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = `https://placehold.co/200x300/1E88E5/ffffff?text=${encodeURIComponent(book.title.slice(0, 10))}`;
              }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Title + Author */}
          <h2 className="text-xl font-semibold text-gray-800 text-center leading-snug">
            {book.title}
          </h2>
          <p className="text-sm text-gray-400 text-center mt-1">{book.author}</p>

          {/* Rating */}
          <div className="flex items-center justify-center gap-1.5 mt-3">
            <div className="flex gap-0.5">{renderStars(book.rating_avg)}</div>
            <span className="text-gray-700 text-sm font-semibold ml-1">
              {book.rating_avg.toFixed(1)}
            </span>
          </div>

          {/* Stats row */}
          <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3 mt-5">
            <div className="flex-1 text-center">
              <p className="text-gray-800 text-sm font-semibold">{book.pages || '—'}</p>
              <p className="text-gray-400 text-[11px] mt-0.5">Pages</p>
            </div>
            <div className="w-px h-8 bg-gray-200" />
            <div className="flex-1 text-center">
              <p className="text-gray-800 text-sm font-semibold">{book.rating_count}</p>
              <p className="text-gray-400 text-[11px] mt-0.5">Ratings</p>
            </div>
            <div className="w-px h-8 bg-gray-200" />
            <div className="flex-1 text-center">
              <p className="text-gray-800 text-sm font-semibold">{book.review_count}</p>
              <p className="text-gray-400 text-[11px] mt-0.5">Reviews</p>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-gray-500 leading-relaxed mt-5">
            {book.description}
          </p>

          {/* Genre + Availability */}
          <div className="flex items-center justify-between mt-5">
            {book.genre && (
              <span className="px-3 py-1 bg-gray-100 rounded-full text-gray-500 text-xs font-medium">
                {book.genre}
              </span>
            )}
            <span
              className={`badge text-xs ${
                isAvailable ? 'badge-success' : 'badge-danger'
              }`}
            >
              {isAvailable
                ? `${book.available_copies} of ${book.total_copies} available`
                : 'Unavailable'}
            </span>
          </div>

          {/* CTA Button */}
          <button
            onClick={handleRequest}
            disabled={!isAvailable && !!token}
            className={`w-full py-3 rounded-xl text-sm font-semibold mt-5 transition-all duration-200 ${
              !isAvailable && token
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-primary text-white hover:bg-primary-hover active:scale-[0.98] shadow-md shadow-primary/20'
            }`}
          >
            {!token
              ? 'Login to Request'
              : isAvailable
              ? 'Request This Book'
              : 'Unavailable'}
          </button>
        </div>
      </div>
    </div>
  );
}
