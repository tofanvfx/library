import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { booksAPI } from '../api';
import BookCard from '../components/BookCard';
import BookCardSkeleton from '../components/BookCardSkeleton';

const GENRES = ['All', 'Sci-Fi', 'Fantasy', 'Drama', 'Business', 'Education', 'Geography'];

export default function Category() {
  const [searchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeGenre, setActiveGenre] = useState('All');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState('created_at');

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search) params.search = search;
        if (activeGenre !== 'All') params.genre = activeGenre;
        if (sort) params.sort = sort;
        const res = await booksAPI.getAll(params);
        setBooks(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, [activeGenre, search, sort]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-xl font-semibold text-gray-800">Browse Books</h1>

        <div className="flex gap-3">
          {/* Sort */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="input-field w-auto text-xs"
          >
            <option value="created_at">Newest</option>
            <option value="rating">Top Rated</option>
            <option value="title">Title A-Z</option>
          </select>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search books..."
          className="input-field pl-10"
        />
      </div>

      {/* Genre pills */}
      <div className="flex flex-wrap gap-2">
        {GENRES.map((genre) => (
          <button
            key={genre}
            onClick={() => setActiveGenre(genre)}
            className={`pill ${activeGenre === genre ? 'pill-active' : 'pill-inactive'}`}
          >
            {genre}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {loading
          ? Array.from({ length: 10 }).map((_, i) => <BookCardSkeleton key={i} />)
          : books.map((book) => <BookCard key={book.id} book={book} />)}
        {!loading && books.length === 0 && (
          <div className="col-span-full text-center py-16">
            <p className="text-gray-400">No books match your search</p>
          </div>
        )}
      </div>
    </div>
  );
}
