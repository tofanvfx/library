import { useNavigate } from 'react-router-dom';
import { Star, BookOpen, MessageSquare, Users } from 'lucide-react';
import useBookStore from '../../stores/bookStore';
import useAuthStore from '../../stores/authStore';
import { requestsAPI } from '../../api';
import toast from 'react-hot-toast';

export default function DetailPanel() {
  const { selectedBook } = useBookStore();
  const { token, user } = useAuthStore();
  const navigate = useNavigate();

  if (!selectedBook) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6">
        <div className="w-16 h-16 rounded-2xl bg-navy-light flex items-center justify-center mb-4">
          <BookOpen className="w-8 h-8 text-navy-muted" />
        </div>
        <h3 className="text-white/80 text-sm font-medium mb-2">No book selected</h3>
        <p className="text-navy-muted text-xs leading-relaxed">
          Click on a book card to see its details here
        </p>
      </div>
    );
  }

  const book = selectedBook;
  const isAvailable = book.available_copies > 0;

  const handleRequest = async () => {
    if (!token) {
      navigate(`/login?redirect=/&book=${book.id}`);
      return;
    }
    try {
      await requestsAPI.create(book.id);
      toast.success('Book requested successfully!');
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
            i < fullStars ? 'fill-yellow-400 text-yellow-400' : 'text-gray-500'
          }`}
        />
      );
    }
    return stars;
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto px-5 py-6">
      {/* Book Cover */}
      <div className="flex justify-center mb-5">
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

      {/* Title + Author */}
      <h2 className="text-white text-base font-medium text-center leading-snug mb-1">
        {book.title}
      </h2>
      <p className="text-navy-muted text-[13px] text-center mb-3">
        {book.author}
      </p>

      {/* Rating */}
      <div className="flex items-center justify-center gap-1.5 mb-5">
        <div className="flex gap-0.5">{renderStars(book.rating_avg)}</div>
        <span className="text-white text-sm font-medium ml-1">
          {book.rating_avg.toFixed(1)}
        </span>
      </div>

      {/* Stats row */}
      <div className="flex items-center justify-between bg-navy-light/60 rounded-xl px-3 py-3 mb-5">
        <div className="flex-1 text-center">
          <p className="text-white text-sm font-semibold">{book.pages || '—'}</p>
          <p className="text-navy-muted text-[10px] mt-0.5">Pages</p>
        </div>
        <div className="w-px h-8 bg-white/10" />
        <div className="flex-1 text-center">
          <p className="text-white text-sm font-semibold">{book.rating_count}</p>
          <p className="text-navy-muted text-[10px] mt-0.5">Ratings</p>
        </div>
        <div className="w-px h-8 bg-white/10" />
        <div className="flex-1 text-center">
          <p className="text-white text-sm font-semibold">{book.review_count}</p>
          <p className="text-navy-muted text-[10px] mt-0.5">Reviews</p>
        </div>
      </div>

      {/* Description */}
      <div className="mb-6 flex-1">
        <p className="text-navy-muted text-xs leading-relaxed line-clamp-5">
          {book.description}
        </p>
      </div>

      {/* Availability badge */}
      <div className="flex justify-center mb-3">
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
        className={`w-full py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
          !isAvailable && token
            ? 'bg-gray-500 text-gray-300 cursor-not-allowed'
            : 'bg-primary text-white hover:bg-primary-hover active:scale-[0.98]'
        }`}
      >
        {!token
          ? 'Login to Request'
          : isAvailable
          ? 'Request This Book'
          : 'Unavailable'}
      </button>

      {/* Genre tag */}
      {book.genre && (
        <div className="flex justify-center mt-4">
          <span className="px-3 py-1 bg-navy-light rounded-full text-navy-muted text-[11px]">
            {book.genre}
          </span>
        </div>
      )}
    </div>
  );
}
