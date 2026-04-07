import { useState, useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import { booksAPI } from '../api';
import BookCard from '../components/BookCard';
import BookCardSkeleton from '../components/BookCardSkeleton';

const GENRES = ['All', 'Sci-Fi', 'Fantasy', 'Drama', 'Business', 'Education'];

export default function Discover() {
  const [recommended, setRecommended] = useState([]);
  const [books, setBooks] = useState([]);
  const [activeGenre, setActiveGenre] = useState('All');
  const [loading, setLoading] = useState(true);
  const [loadingAll, setLoadingAll] = useState(true);

  // Fetch recommended
  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await booksAPI.getRecommended();
        setRecommended(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  // Fetch by genre
  useEffect(() => {
    const fetch = async () => {
      setLoadingAll(true);
      try {
        const params = activeGenre !== 'All' ? { genre: activeGenre } : {};
        const res = await booksAPI.getAll(params);
        setBooks(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingAll(false);
      }
    };
    fetch();
  }, [activeGenre]);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Recommended Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-gray-800">Recommended</h2>
          <button
            onClick={() => setActiveGenre('All')}
            className="flex items-center gap-1 text-primary text-sm font-medium hover:underline"
          >
            See All <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <BookCardSkeleton key={i} />)
            : recommended.slice(0, 4).map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
        </div>
      </section>

      {/* Categories Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-gray-800">Categories</h2>
        </div>

        {/* Genre pills */}
        <div className="flex flex-wrap gap-2 mb-5">
          {GENRES.map((genre) => (
            <button
              key={genre}
              onClick={() => setActiveGenre(genre)}
              className={`pill ${
                activeGenre === genre ? 'pill-active' : 'pill-inactive'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>

        {/* Books grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {loadingAll
            ? Array.from({ length: 10 }).map((_, i) => <BookCardSkeleton key={i} />)
            : books.map((book) => <BookCard key={book.id} book={book} />)}
          {!loadingAll && books.length === 0 && (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-400 text-sm">No books found in this category</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
