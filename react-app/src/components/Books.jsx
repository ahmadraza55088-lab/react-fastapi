import { useEffect, useState, useRef } from "react";
import ViewModal from "./VewModal";
import AddEdit from "./AddEdit";

function Books() {
  const [data, setData] = useState([]);
  const isAlreadyCall = useRef(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedEditBook, setSelectedEditBook] = useState(null);
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // API call
  async function getAllBooks() {
    if (isAlreadyCall.current) return;
    isAlreadyCall.current = true;

    const API_URL = `${import.meta.env.VITE_API_URL}/books`;
    const res = await fetch(API_URL);
    const result = await res.json();
    setData(result);
  }

  useEffect(() => {
    const initAPI = () => {
      getAllBooks();
    };

    initAPI();
  }, []);

  async function searchFilter(inputValue) {
    const searchTerm = inputValue.toLowerCase();
    if (!searchTerm) return;
    const API_URL = `${import.meta.env.VITE_API_URL}/search/?q=${searchTerm}`;
    const res = await fetch(API_URL);
    const result = await res.json();
    setData(result);
  }

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery.length >= 3) {
        searchFilter(searchQuery);
      }
    }, 500);

    if (!searchQuery || searchQuery.length === 0 || searchQuery.length == "") {
      isAlreadyCall.current = false;
      getAllBooks();
    }

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  function handleView(item) {
    setIsModalOpen(true);
    setSelectedBook(item);
  }

  function addEditHandle() {
    setSelectedEditBook(null);
    setIsAddEditModalOpen(true);
  }

  function editHandle(item) {
    setSelectedEditBook(item);
    setIsAddEditModalOpen(true);
  }

  async function handleDelete(id) {
    try {
      const isConfirmed = confirm("Are you sure?");

      if (!isConfirmed) return;

      const API_URL = `${import.meta.env.VITE_API_URL}/delete/${id}`;
      const res = await fetch(API_URL, { method: "delete" });
      const result = await res.json();
      if (result.status_code == 200) {
        setData(data.filter((item) => item.id != id));
      }
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <>
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Books Library
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Manage and organize your book collection.
              </p>
            </div>

            <button
              onClick={() => addEditHandle()}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-emerald-700 hover:to-green-700 hover:shadow-lg hover:shadow-emerald-600/30 active:translate-y-0"
            >
              <span className="text-lg leading-none">+</span>
              Add New Record
            </button>
          </div>

          {/* Books Container */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/60">
            {/* Section Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-semibold text-slate-800">
                        All Books
                      </h2>
                    </div>
                    <div>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                        {data.length} Records
                      </span>
                    </div>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Your complete book collection
                  </p>
                </div>
              </div>
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  placeholder="Search..."
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 pr-9 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Responsive Books Grid */}
            {data.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:gap-5 sm:p-5 lg:grid-cols-3 xl:grid-cols-4">
                {data.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    {/* Card Header */}
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium text-slate-400">
                          BOOK #{String(index + 1).padStart(2, "0")}
                        </span>

                        <span className="inline-flex shrink-0 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
                          {item.type}
                        </span>
                      </div>

                      <h3 className="mt-2 break-words text-base font-bold leading-snug text-slate-800">
                        {item.name}
                      </h3>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-600 mt-2 line-clamp-3">
                      {item.description?.length > 60
                        ? `${item.description.slice(0, 60)}...`
                        : item.description}
                    </p>

                    {/* Book Details */}
                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3">
                      <div className="min-w-0">
                        <span className="block text-xs font-medium text-slate-400">
                          AUTHOR
                        </span>

                        <p className="mt-1 break-words text-sm font-semibold text-slate-700">
                          {item.author}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <span className="block text-xs font-medium text-slate-400">
                          PRICE
                        </span>

                        <p className="mt-1 text-sm font-semibold text-emerald-700">
                          ₹{item.price}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-auto grid grid-cols-3 gap-2 pt-4">
                      <button
                        onClick={() => handleView(item)}
                        className="cursor-pointer rounded-lg border border-blue-200 bg-blue-50 px-2 py-2 text-xs font-semibold text-blue-700 transition-all duration-200 hover:border-blue-600 hover:bg-blue-600 hover:text-white"
                      >
                        View
                      </button>

                      <button
                        onClick={() => editHandle(item)}
                        className="cursor-pointer rounded-lg border border-amber-200 bg-amber-50 px-2 py-2 text-xs font-semibold text-amber-700 transition-all duration-200 hover:border-amber-500 hover:bg-amber-500 hover:text-white"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(item.id)}
                        className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-2 py-2 text-xs font-semibold text-red-600 transition-all duration-200 hover:border-red-600 hover:bg-red-600 hover:text-white"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-3xl">
                  📚
                </div>

                <h3 className="text-lg font-semibold text-slate-800">
                  No books found
                </h3>

                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  Your library is currently empty. Add your first book to get
                  started.
                </p>
              </div>
            )}
          </div>

          <p className="mt-4 text-right text-xs text-slate-400">
            Books Management System
          </p>
        </div>
      </div>

      {/* Single reusable modal */}
      <ViewModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        bookData={selectedBook}
      />

      <AddEdit
        key={selectedEditBook?.id || "new"}
        isOpen={isAddEditModalOpen}
        onOpenChange={setIsAddEditModalOpen}
        setData={setData}
        selectedEditBook={selectedEditBook}
      />
    </>
  );
}

export default Books;
