"use client";

import { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";

const API_BASE = "https://api.ammarulhoque.com/SingUpAdmin/videos";
const CATEGORY_API =
  "https://api.ammarulhoque.com/SingUpAdmin/video-categories";

const VideoManagement = () => {
  // ── Video state ──────────────────────────────────────────────────────────────
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [category, setCategory] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [filterCategory, setFilterCategory] = useState("All");

  // ── Category state ───────────────────────────────────────────────────────────
  const [categories, setCategories] = useState([]);
  const [showNewCatInput, setShowNewCatInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState(null);
  const newCatInputRef = useRef(null);

  // ── Fetch videos ─────────────────────────────────────────────────────────────
  const fetchVideos = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_BASE);
      const data = await res.json();
      setVideos(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch videos:", err);
      setVideos([]);
    } finally {
      setLoading(false);
    }
  };

  // ── Fetch categories ─────────────────────────────────────────────────────────
  const fetchCategories = async () => {
    try {
      const res = await fetch(CATEGORY_API);
      const data = await res.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    }
  };

  useEffect(() => {
    fetchVideos();
    fetchCategories();
  }, []);

  // Auto-focus new category input
  useEffect(() => {
    if (showNewCatInput && newCatInputRef.current) {
      newCatInputRef.current.focus();
    }
  }, [showNewCatInput]);

  // ── Reset form ───────────────────────────────────────────────────────────────
  const resetForm = () => {
    setTitle("");
    setVideoUrl("");
    setCategory("");
    setEditingId(null);
    setShowNewCatInput(false);
    setNewCategoryName("");
  };

  // ── Submit (Add / Update video) ──────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !videoUrl.trim()) {
      Swal.fire({
        icon: "error",
        title: "Please fill in title and video URL.",
        showConfirmButton: false,
        timer: 1800,
      });
      return;
    }
    setSubmitting(true);
    try {
      const url = editingId ? `${API_BASE}/${editingId}` : API_BASE;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          videoUrl: videoUrl.trim(),
          category: category,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save video");

      if (editingId) {
        setVideos((prev) =>
          prev.map((v) => (v._id === editingId ? data.video : v)),
        );
      } else {
        setVideos((prev) => [data.video, ...prev]);
      }

      resetForm();
      Swal.fire({
        icon: "success",
        title: editingId ? "Video updated!" : "Video added!",
        showConfirmButton: false,
        timer: 1500,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: error.message,
        showConfirmButton: false,
        timer: 2000,
      });
    } finally {
      setSubmitting(false);
    }
  };

  // ── Edit video ───────────────────────────────────────────────────────────────
  const handleEdit = (video) => {
    setEditingId(video._id);
    setTitle(video.title);
    setVideoUrl(video.videoUrl);
    setCategory(video.category || "");
    setShowNewCatInput(false);
    setNewCategoryName("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ── Delete video ─────────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Delete this video?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });
    if (!result.isConfirmed) return;

    setDeletingId(id);
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete video");
      setVideos((prev) => prev.filter((v) => v._id !== id));
      if (editingId === id) resetForm();
      Swal.fire({
        icon: "success",
        title: "Video deleted!",
        showConfirmButton: false,
        timer: 1500,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: error.message,
        showConfirmButton: false,
        timer: 2000,
      });
    } finally {
      setDeletingId(null);
    }
  };

  // ── Add new category ─────────────────────────────────────────────────────────
  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      newCatInputRef.current?.focus();
      return;
    }
    setAddingCategory(true);
    try {
      const res = await fetch(CATEGORY_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategoryName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add category");

      setCategories((prev) => [...prev, data]);
      // Auto-select the new category
      setCategory(data.name);
      setNewCategoryName("");
      setShowNewCatInput(false);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: error.message,
        showConfirmButton: false,
        timer: 2000,
      });
    } finally {
      setAddingCategory(false);
    }
  };

  // ── Delete category ──────────────────────────────────────────────────────────
  const handleDeleteCategory = async (e, cat) => {
    // Stop click from also triggering the chip select
    e.stopPropagation();

    const result = await Swal.fire({
      title: `Delete "${cat.name}"?`,
      text: "Videos in this category will become uncategorized.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });
    if (!result.isConfirmed) return;

    setDeletingCategoryId(cat._id);
    try {
      const res = await fetch(`${CATEGORY_API}/${cat._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete category");

      setCategories((prev) => prev.filter((c) => c._id !== cat._id));

      // If the deleted category was currently selected, clear it
      if (category === cat.name) setCategory("");

      Swal.fire({
        icon: "success",
        title: `"${cat.name}" deleted!`,
        showConfirmButton: false,
        timer: 1500,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: error.message,
        showConfirmButton: false,
        timer: 2000,
      });
    } finally {
      setDeletingCategoryId(null);
    }
  };

  // ── Category chip click ──────────────────────────────────────────────────────
  const handleCategoryChipClick = (catName) => {
    setCategory((prev) => (prev === catName ? "" : catName));
    setShowNewCatInput(false);
  };

  // ── Filtered videos ──────────────────────────────────────────────────────────
  const filteredVideos =
    filterCategory === "All"
      ? videos
      : videos.filter((v) => v.category === filterCategory);

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-5xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-8 text-gray-800">
        🎬 Video Management
      </h2>

      {/* ══ VIDEO FORM ══════════════════════════════════════════════════════════ */}
      <form
        onSubmit={handleSubmit}
        className="mb-10 bg-white shadow-md rounded-xl p-6 border border-gray-100 space-y-5"
      >
        <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">
          {editingId ? "✏️ Update Video" : "➕ Add New Video"}
        </h3>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Video Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={submitting}
            placeholder="Enter video title"
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 transition"
          />
        </div>

        {/* URL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Video Embed URL <span className="text-red-500">*</span>
          </label>
          <input
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            disabled={submitting}
            placeholder="https://www.youtube.com/embed/VIDEO_ID"
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 transition"
          />
          <p className="text-xs text-gray-400 mt-1">
            Use the YouTube embed URL format above.
          </p>
        </div>

        {/* ── Category Chip Selector ─────────────────────────────────────────── */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category{" "}
            {category && (
              <span className="ml-2 text-xs text-green-600 font-normal">
                ✓ Selected:{" "}
                <strong className="text-green-700">{category}</strong>
              </span>
            )}
          </label>

          <div className="flex flex-wrap gap-2 items-center">
            {/* ── Category chips with delete × button ── */}
            {categories.map((cat) => {
              const isSelected = category === cat.name;
              const isDeleting = deletingCategoryId === cat._id;

              return (
                <div
                  key={cat._id}
                  className={`group relative flex items-center gap-1.5 pl-4 pr-2 py-1.5 rounded-full text-sm font-medium border transition-all duration-150 cursor-pointer select-none ${
                    isSelected
                      ? "bg-green-600 text-white border-green-600 shadow-sm scale-105"
                      : "bg-gray-50 text-gray-700 border-gray-300 hover:border-green-400 hover:bg-green-50"
                  }`}
                  onClick={() =>
                    !isDeleting && handleCategoryChipClick(cat.name)
                  }
                >
                  {/* Checkmark when selected */}
                  {isSelected && (
                    <svg
                      className="w-3 h-3 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}

                  {/* Category name */}
                  <span>{isDeleting ? "Deleting..." : cat.name}</span>

                  {/* ── Delete × button ── */}
                  {!isDeleting && (
                    <button
                      type="button"
                      onClick={(e) => handleDeleteCategory(e, cat)}
                      title={`Delete "${cat.name}" category`}
                      className={`ml-0.5 flex items-center justify-center w-4 h-4 rounded-full text-xs font-bold leading-none transition-all duration-150
                        ${
                          isSelected
                            ? "text-green-200 hover:text-white hover:bg-green-500"
                            : "text-gray-400 hover:text-white hover:bg-red-500"
                        }
                        opacity-60 group-hover:opacity-100`}
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}

            {/* ── "+ Add New Category" chip ── */}
            {!showNewCatInput ? (
              <button
                type="button"
                onClick={() => setShowNewCatInput(true)}
                disabled={submitting}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium border-2 border-dashed border-indigo-400 text-indigo-600 hover:bg-indigo-50 transition"
              >
                <span className="text-base leading-none">+</span>
                Add New Category
              </button>
            ) : (
              /* Inline input */
              <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-300 rounded-full px-3 py-1.5">
                <input
                  ref={newCatInputRef}
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCategory();
                    }
                    if (e.key === "Escape") {
                      setShowNewCatInput(false);
                      setNewCategoryName("");
                    }
                  }}
                  placeholder="Type name, press Enter..."
                  disabled={addingCategory}
                  className="bg-transparent text-sm text-indigo-800 placeholder-indigo-300 outline-none w-40"
                />
                <button
                  type="button"
                  onClick={handleAddCategory}
                  disabled={addingCategory || !newCategoryName.trim()}
                  className="text-xs bg-indigo-600 text-white px-2.5 py-1 rounded-full hover:bg-indigo-700 disabled:opacity-50 transition whitespace-nowrap"
                >
                  {addingCategory ? "Saving..." : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowNewCatInput(false);
                    setNewCategoryName("");
                  }}
                  disabled={addingCategory}
                  className="text-indigo-400 hover:text-red-500 text-xl leading-none transition"
                >
                  ×
                </button>
              </div>
            )}
          </div>

          {/* Clear selection */}
          {category && (
            <button
              type="button"
              onClick={() => setCategory("")}
              className="mt-2 text-xs text-gray-400 hover:text-red-500 transition"
            >
              ✕ Clear selection
            </button>
          )}
        </div>

        {/* Submit / Cancel */}
        <div className="flex gap-3 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="bg-green-600 text-white px-7 py-2 rounded-lg hover:bg-green-700 transition font-medium disabled:opacity-50"
          >
            {editingId
              ? submitting
                ? "Updating..."
                : "Update Video"
              : submitting
                ? "Adding..."
                : "Add Video"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              disabled={submitting}
              className="px-5 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* ══ FILTER TABS ══════════════════════════════════════════════════════════ */}
      {videos.length > 0 && (
        <div className="mb-6">
          <p className="text-xs text-gray-500 font-medium mb-2 uppercase tracking-wide">
            Filter by Category
          </p>
          <div className="flex flex-wrap gap-2">
            {["All", ...categories.map((c) => c.name)].map((cat) => {
              const count =
                cat === "All"
                  ? videos.length
                  : videos.filter((v) => v.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${
                    filterCategory === cat
                      ? "bg-green-600 text-white border-green-600 shadow-sm"
                      : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {cat}
                  <span
                    className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${
                      filterCategory === cat
                        ? "bg-green-500 text-white"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ VIDEO GRID ═══════════════════════════════════════════════════════════ */}
      {loading ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-3">⏳</div>
          <p>Loading videos...</p>
        </div>
      ) : filteredVideos.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-3">📭</div>
          <p>
            {filterCategory === "All"
              ? "No videos found. Add your first video above."
              : `No videos in "${filterCategory}" category.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredVideos.map((video) => (
            <div
              key={video._id}
              className="bg-white shadow rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition flex flex-col"
            >
              {/* Category badge */}
              <div className="px-4 pt-3 pb-1">
                {video.category ? (
                  <span className="bg-green-100 text-green-700 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                    {video.category}
                  </span>
                ) : (
                  <span className="bg-gray-100 text-gray-400 text-xs px-2.5 py-0.5 rounded-full">
                    Uncategorized
                  </span>
                )}
              </div>

              {/* Title */}
              <div className="px-4 py-2">
                <h3 className="font-semibold text-gray-800 text-base">
                  {video.title}
                </h3>
              </div>

              {/* Iframe */}
              <div className="px-4 pb-3">
                <div
                  className="w-full rounded-lg overflow-hidden bg-black"
                  style={{ aspectRatio: "16/9" }}
                >
                  <iframe
                    src={video.videoUrl}
                    title={video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                    style={{ minHeight: "190px" }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="px-4 pb-4 mt-auto flex gap-2">
                <button
                  onClick={() => handleEdit(video)}
                  disabled={submitting}
                  className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-2 rounded-lg text-sm font-medium transition"
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDelete(video._id)}
                  disabled={deletingId === video._id}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
                >
                  {deletingId === video._id ? "Deleting..." : "🗑 Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VideoManagement;
