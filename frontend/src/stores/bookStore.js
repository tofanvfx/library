import { create } from 'zustand';

const useBookStore = create((set) => ({
  selectedBook: null,
  setSelectedBook: (book) => set({ selectedBook: book }),
  clearSelectedBook: () => set({ selectedBook: null }),
}));

export default useBookStore;
