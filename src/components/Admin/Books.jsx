"use client";
import { useEffect, useState } from "react";
import { ImSpinner9 } from "react-icons/im";
import Swal from "sweetalert2";

const Books = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingBookId, setEditingBookId] = useState(null);
  const [newBook, setNewBook] = useState({ title: "", link: "", image: null });
  const [imagePreview, setImagePreview] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [deletingBookId, setDeletingBookId] = useState(null);

  const API_BASE = "https://api.ammarulhoque.com";

  useEffect(() => {
    fetch(`${API_BASE}/SingUpAdmin/get-books`)
      .then((res) => res.json())
      .then((data) => {
        setBooks(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch books:", err);
        setLoading(false);
        Swal.fire("Error", "Failed to fetch books!", "error");
      });
  }, []);

  const resetForm = () => {
    setNewBook({ title: "", link: "", image: null });
    setImagePreview(null);
    setEditingBookId(null);
    setFormSubmitting(false);
    setShowForm(false);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setNewBook({ ...newBook, image: file });

    if (file) {
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleEditClick = (book) => {
    setShowForm(true);
    setEditingBookId(book._id);
    setNewBook({ title: book.title, link: book.link, image: null });
    setImagePreview(`${API_BASE}${book.image}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newBook.title || !newBook.link) {
      return Swal.fire("Warning", "Title and Link are required", "warning");
    }

    setFormSubmitting(true);

    const formData = new FormData();
    formData.append("title", newBook.title);
    formData.append("link", newBook.link);
    if (newBook.image) {
      formData.append("image", newBook.image);
    }

    try {
      let url = `${API_BASE}/SingUpAdmin/add-book`;
      let method = "POST";

      if (editingBookId) {
        url = `${API_BASE}/SingUpAdmin/update-book/${editingBookId}`;
        method = "PUT";
      }

      const res = await fetch(url, { method, body: formData });
      const data = await res.json();

      if (res.ok) {
        if (editingBookId) {
          setBooks((prev) =>
            prev.map((b) => (b._id === editingBookId ? data.book : b)),
          );
          Swal.fire("Success", "Book updated successfully!", "success");
        } else {
          setBooks([data.book, ...books]);
          Swal.fire("Success", "Book added successfully!", "success");
        }
        resetForm();
      } else {
        Swal.fire("Error", data.error || "Failed to save book", "error");
      }
    } catch (error) {
      console.error("Error saving:", error);
      Swal.fire("Error", "Something went wrong!", "error");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDelete = async (id, imagePath) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to delete this book?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });

    if (!result.isConfirmed) return;

    setDeletingBookId(id);

    try {
      const res = await fetch(`${API_BASE}/SingUpAdmin/delete-book/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imagePath }),
      });
      const data = await res.json();

      if (res.ok) {
        setBooks((prev) => prev.filter((book) => book._id !== id));
        if (editingBookId === id) resetForm();
        Swal.fire("Deleted!", "Book has been deleted.", "success");
      } else {
        Swal.fire("Error", data.error || "Failed to delete book", "error");
      }
    } catch (error) {
      console.error("Delete error:", error);
      Swal.fire("Error", "Something went wrong while deleting!", "error");
    } finally {
      setDeletingBookId(null);
    }
  };

  return (
    <div className="py-10 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-800 border-b-2 border-blue-500 inline-block">
            বই ম্যানেজমেন্ট
          </h2>
          <button
            onClick={() => {
              if (showForm) resetForm();
              else setShowForm(true);
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            {showForm ? "Cancel" : "➕ Add New Book"}
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-white p-6 rounded-lg shadow-md mb-10 border"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Book Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newBook.title}
                  onChange={(e) =>
                    setNewBook({ ...newBook, title: e.target.value })
                  }
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-400"
                  placeholder="Enter book title"
                />
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Book Link <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  value={newBook.link}
                  onChange={(e) =>
                    setNewBook({ ...newBook, link: e.target.value })
                  }
                  placeholder="https://example.com/book"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Book Image {editingBookId ? "(leave empty to keep)" : ""}
                  <span
                    className={editingBookId ? "text-gray-400" : "text-red-500"}
                  >
                    *
                  </span>
                </label>
                <div className="relative w-full">
                  <input
                    type="file"
                    accept="image/*"
                    id="bookImage"
                    onChange={handleImageChange}
                    className="hidden"
                    {...(!editingBookId && { required: true })}
                  />
                  <label
                    htmlFor="bookImage"
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded cursor-pointer hover:bg-blue-700 transition select-none"
                  >
                    📁 Choose Image
                  </label>
                  {newBook.image && (
                    <p className="mt-2 text-sm text-gray-600">
                      Selected:{" "}
                      <span className="font-medium">{newBook.image.name}</span>
                    </p>
                  )}
                </div>
                {imagePreview && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-600 mb-2">Preview:</p>
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="h-48 w-32 object-cover rounded shadow"
                    />
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={formSubmitting}
              className={`mt-6 px-6 py-2 text-white rounded transition ${
                formSubmitting
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700"
              }`}
            >
              {formSubmitting ? (
                <span className="flex items-center gap-2">
                  <ImSpinner9 className="animate-spin" />
                  {editingBookId ? "Updating Book..." : "Adding Book..."}
                </span>
              ) : editingBookId ? (
                "✏️ Update Book"
              ) : (
                "✅ Add Book"
              )}
            </button>
          </form>
        )}

        {loading ? (
          <div className="flex justify-center items-center h-60">
            <ImSpinner9 className="animate-spin text-5xl text-blue-500" />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {books.map((book, index) => (
              <div
                key={book._id || index}
                className="flex flex-col bg-white shadow-md rounded-lg overflow-hidden transition hover:shadow-lg"
              >
                <img
                  src={`${API_BASE}${book.image}`}
                  alt={book.title || `book-${index}`}
                  className="w-full h-72 object-cover"
                />
                <div className="p-4 flex-1 flex flex-col items-center justify-between">
                  <div className="text-center">
                    <h3 className="text-base font-semibold text-gray-800 mb-1">
                      {book.title}
                    </h3>
                    <a
                      href={book.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 text-sm underline hover:text-blue-800"
                    >
                      Visit Link
                    </a>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => handleEditClick(book)}
                      className="flex-1 px-3 py-1 bg-yellow-500 text-white text-xs rounded hover:bg-yellow-600 transition"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(book._id, book.image)}
                      disabled={deletingBookId === book._id}
                      className={`flex-1 px-3 py-1 text-white text-xs rounded transition ${
                        deletingBookId === book._id
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-red-500 hover:bg-red-600"
                      }`}
                    >
                      {deletingBookId === book._id ? (
                        <span className="flex items-center justify-center gap-1">
                          <ImSpinner9 className="animate-spin text-sm" />{" "}
                          Deleting...
                        </span>
                      ) : (
                        "🗑 Delete"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Books;
