import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Search } from 'lucide-react';
import { booksAPI, adminAPI } from '../api';
import toast from 'react-hot-toast';

const EMPTY_FORM = {
  title: '', author: '', isbn: '', genre: '', description: '',
  cover_url: '', total_copies: 1, pages: '', rating_avg: 0, rating_count: 0, review_count: 0,
};

export default function ManageBooks() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await booksAPI.getAll({ search: search || undefined });
      setBooks(res.data);
    } catch (err) {
      toast.error('Failed to load books');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBooks(); }, [search]);

  const openAdd = () => {
    setEditingBook(null);
    setForm(EMPTY_FORM);
    setDrawerOpen(true);
  };

  const openEdit = (book) => {
    setEditingBook(book);
    setForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn || '',
      genre: book.genre || '',
      description: book.description || '',
      cover_url: book.cover_url || '',
      total_copies: book.total_copies,
      pages: book.pages || '',
      rating_avg: book.rating_avg || 0,
      rating_count: book.rating_count || 0,
      review_count: book.review_count || 0,
    });
    setDrawerOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = { ...form, pages: form.pages ? Number(form.pages) : null };
      if (editingBook) {
        await adminAPI.updateBook(editingBook.id, data);
        toast.success('Book updated!');
      } else {
        await adminAPI.createBook(data);
        toast.success('Book added!');
      }
      setDrawerOpen(false);
      fetchBooks();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this book?')) return;
    try {
      await adminAPI.deleteBook(id);
      toast.success('Book deleted');
      fetchBooks();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-xl font-semibold text-gray-800">Manage Books</h1>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2 w-fit">
          <Plus className="w-4 h-4" />
          Add Book
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search books..."
          className="input-field pl-10"
        />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 bg-gray-50">
                <th className="px-4 py-3 font-medium">Cover</th>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Author</th>
                <th className="px-4 py-3 font-medium">Genre</th>
                <th className="px-4 py-3 font-medium">Copies</th>
                <th className="px-4 py-3 font-medium">Rating</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                  <td className="px-4 py-3">
                    <img
                      src={book.cover_url}
                      alt=""
                      className="w-10 h-14 object-cover rounded-md bg-gray-100"
                      onError={(e) => { e.target.src = 'https://placehold.co/60x80/e2e8f0/94a3b8?text=📖'; }}
                    />
                  </td>
                  <td className="px-4 py-3 text-gray-700 font-medium max-w-[200px] truncate">{book.title}</td>
                  <td className="px-4 py-3 text-gray-500">{book.author}</td>
                  <td className="px-4 py-3">
                    <span className="badge badge-gray text-[10px]">{book.genre || '—'}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {book.available_copies}/{book.total_copies}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{book.rating_avg?.toFixed(1)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(book)}
                        className="p-1.5 rounded-md hover:bg-blue-50 text-primary transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(book.id)}
                        className="p-1.5 rounded-md hover:bg-red-50 text-danger transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && books.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-gray-400">No books found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over Drawer */}
      {drawerOpen && (
        <>
          <div className="fixed inset-0 bg-black/30 z-40" onClick={() => setDrawerOpen(false)} />
          <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 shadow-2xl animate-slide-up overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">{editingBook ? 'Edit Book' : 'Add New Book'}</h2>
                <button onClick={() => setDrawerOpen(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm text-gray-600 mb-1 block">Title *</label>
                  <input type="text" required value={form.title}
                    onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
                    className="input-field" />
                </div>
                <div>
                  <label className="text-sm text-gray-600 mb-1 block">Author *</label>
                  <input type="text" required value={form.author}
                    onChange={(e) => setForm(f => ({ ...f, author: e.target.value }))}
                    className="input-field" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm text-gray-600 mb-1 block">ISBN</label>
                    <input type="text" value={form.isbn}
                      onChange={(e) => setForm(f => ({ ...f, isbn: e.target.value }))}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-600 mb-1 block">Genre</label>
                    <select value={form.genre}
                      onChange={(e) => setForm(f => ({ ...f, genre: e.target.value }))}
                      className="input-field">
                      <option value="">Select</option>
                      <option value="Sci-Fi">Sci-Fi</option>
                      <option value="Fantasy">Fantasy</option>
                      <option value="Drama">Drama</option>
                      <option value="Business">Business</option>
                      <option value="Education">Education</option>
                      <option value="Geography">Geography</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-600 mb-1 block">Description</label>
                  <textarea rows={3} value={form.description}
                    onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                    className="input-field resize-none" />
                </div>
                <div>
                  <label className="text-sm text-gray-600 mb-1 block">Cover URL</label>
                  <input type="url" value={form.cover_url}
                    onChange={(e) => setForm(f => ({ ...f, cover_url: e.target.value }))}
                    placeholder="https://covers.openlibrary.org/b/isbn/..."
                    className="input-field" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm text-gray-600 mb-1 block">Total Copies</label>
                    <input type="number" min="1" value={form.total_copies}
                      onChange={(e) => setForm(f => ({ ...f, total_copies: Number(e.target.value) }))}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-600 mb-1 block">Pages</label>
                    <input type="number" value={form.pages}
                      onChange={(e) => setForm(f => ({ ...f, pages: e.target.value }))}
                      className="input-field" />
                  </div>
                </div>
                <button type="submit" disabled={saving} className="btn-primary w-full py-3 mt-2">
                  {saving ? 'Saving...' : editingBook ? 'Update Book' : 'Add Book'}
                </button>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
