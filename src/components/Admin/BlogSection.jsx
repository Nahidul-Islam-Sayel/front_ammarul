"use client";

import { Editor } from "@tinymce/tinymce-react";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";

const API_BASE = "https://api.ammarulhoque.com/SingUpAdmin/blogs";

const BlogSection = () => {
  const [blogs, setBlogs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingBlogId, setEditingBlogId] = useState(null);

  const [titleBn, setTitleBn] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [contentBn, setContentBn] = useState("");
  const [contentEn, setContentEn] = useState("");
  const [contentAr, setContentAr] = useState("");
  const [category, setCategory] = useState("");

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Controls for toggling English and Arabic inputs inside the form
  const [showEnglishInputs, setShowEnglishInputs] = useState(false);
  const [showArabicInputs, setShowArabicInputs] = useState(false);

  const categories = [
    "অনুবাদ",
    "ইতিহাস",
    "ইসলামি শিক্ষাব্যবস্থা",
    "জীবনী",
    "নির্মল জীবন",
    "পূর্বসূরী",
    "প্রশ্নোত্তর",
    "বুক রিভিউ",
    "তাফসীর",
    "হাদীস",
    "ফিকহ",
    "আখলাক",
    "ইসলামি অর্থনীতি",
    "অন্যান্য",
  ];

  const editorInit = {
    height: 300,
    menubar: false,
    branding: false,
    toolbar_mode: "wrap",
    plugins: "lists advlist",
    toolbar:
      "fontfamily fontsize | bold italic underline strikethrough superscript subscript | forecolor backcolor | alignleft aligncenter alignright alignjustify | numlist bullist | outdent indent | removeformat",
    font_size_formats: "8pt 10pt 11pt 12pt 14pt 18pt 24pt 36pt",
    font_family_formats:
      "Arial=arial,helvetica,sans-serif; Calibri=calibri,sans-serif; Times New Roman=times new roman,times; Courier New=courier new,courier;",
    content_style:
      "body { font-family: Calibri,Arial,sans-serif; font-size:14pt }",
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_BASE);
      const data = await res.json();
      setBlogs(data);
    } catch (err) {
      console.error("Failed to fetch blogs:", err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitleBn("");
    setTitleEn("");
    setTitleAr("");
    setContentBn("");
    setContentEn("");
    setContentAr("");
    setCategory("");
    setImageFile(null);
    setImagePreview(null);
    setEditingBlogId(null);
    setShowForm(false);
    setShowEnglishInputs(false);
    setShowArabicInputs(false);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImageFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  // Open form for editing with optional language toggles
  const handleEditClick = (blog, options = { en: false, ar: false }) => {
    setShowForm(true);
    setEditingBlogId(blog._id);
    setTitleBn(blog.title?.bn || "");
    setTitleEn(blog.title?.en || "");
    setTitleAr(blog.title?.ar || "");
    setContentBn(blog.content?.bn || "");
    setContentEn(blog.content?.en || "");
    setContentAr(blog.content?.ar || "");
    setCategory(blog.category || "");
    setImageFile(null);
    setImagePreview(
      blog.image ? `https://api.ammarulhoque.com${blog.image}` : null,
    );

    setShowEnglishInputs(
      !!options.en || (!!blog.title?.en && !!blog.content?.en),
    );
    setShowArabicInputs(
      !!options.ar || (!!blog.title?.ar && !!blog.content?.ar),
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Bangla title/content required always
    if (!titleBn.trim() || !contentBn.trim()) {
      alert("বাংলা শিরোনাম এবং কনটেন্ট বাধ্যতামূলক।");
      return;
    }

    setSubmitting(true);

    const formData = new FormData();
    formData.append("titleBn", titleBn);
    formData.append("titleEn", titleEn);
    formData.append("titleAr", titleAr);
    formData.append("contentBn", contentBn);
    formData.append("contentEn", contentEn);
    formData.append("contentAr", contentAr);
    formData.append("category", category);
    if (imageFile) formData.append("image", imageFile);

    try {
      const url = editingBlogId ? `${API_BASE}/${editingBlogId}` : API_BASE;
      const method = editingBlogId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save blog");

      if (editingBlogId) {
        setBlogs((prev) =>
          prev.map((b) => (b._id === editingBlogId ? data.blog : b)),
        );
      } else {
        setBlogs([data.blog, ...blogs]);
      }

      // After submit, reset form if new blog
      if (!editingBlogId) {
        resetForm();
      } else {
        setEditingBlogId(data.blog._id);
      }

      Swal.fire({
        icon: "success",
        title: editingBlogId ? "Blog Updated!" : "Blog Submitted!",
        showConfirmButton: false,
        timer: 1500,
      });
    } catch (error) {
      alert(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you really want to delete this blog? This action cannot be undone.",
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
      const res = await fetch(`${API_BASE}/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete blog");

      setBlogs(blogs.filter((b) => b._id !== id));
      if (editingBlogId === id) resetForm();

      Swal.fire({
        icon: "success",
        title: "Blog Deleted!",
        showConfirmButton: false,
        timer: 1500,
      });
    } catch (error) {
      alert(error.message);
    } finally {
      setDeletingId(null);
    }
  };

  const stripHtml = (html) => {
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.textContent || div.innerText || "";
  };

  return (
    <div className="py-10 min-h-screen ">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-800 border-b-2 border-blue-500 inline-block">
            ব্লগ ম্যানেজমেন্ট
          </h2>
          <button
            onClick={() => (showForm ? resetForm() : setShowForm(true))}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            disabled={submitting || loading}
          >
            {showForm ? "Cancel" : "➕ Add New Blog"}
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-white p-6 rounded-lg shadow-md mb-10 border space-y-6"
          >
            {/* Category */}
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded"
                disabled={submitting}
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Bangla Title & Content */}
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">
                শিরোনাম (বাংলা) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={titleBn}
                onChange={(e) => setTitleBn(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded"
                disabled={submitting}
              />
              <label className="block mt-3 mb-1 text-sm font-medium text-gray-700">
                কনটেন্ট (বাংলা) <span className="text-red-500">*</span>
              </label>
              <Editor
                apiKey="id1t55yki03yhd9cd2sfx56aeij4385wwmtsrgv0cggzbe94"
                value={contentBn}
                onEditorChange={setContentBn}
                init={editorInit}
                disabled={submitting}
              />
            </div>

            {/* Add English Button below Bangla inputs */}
            {!showEnglishInputs && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setShowEnglishInputs(true)}
                  className="px-5 py-2 bg-blue-600 text-white rounded shadow hover:bg-blue-700 transition"
                  disabled={submitting}
                >
                  ➕ Add English
                </button>
              </div>
            )}

            {/* English inputs */}
            {showEnglishInputs && (
              <div>
                <label className="block mt-6 mb-1 text-sm font-medium text-gray-700">
                  Title (English)
                </label>
                <input
                  type="text"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded"
                  disabled={submitting}
                />
                <label className="block mt-3 mb-1 text-sm font-medium text-gray-700">
                  Content (English)
                </label>
                <Editor
                  apiKey="id1t55yki03yhd9cd2sfx56aeij4385wwmtsrgv0cggzbe94"
                  value={contentEn}
                  onEditorChange={setContentEn}
                  init={editorInit}
                  disabled={submitting}
                />

                {/* Add Arabic Button below English inputs */}
                {!showArabicInputs && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => setShowArabicInputs(true)}
                      className="px-5 py-2 bg-green-600 text-white rounded shadow hover:bg-green-700 transition"
                      disabled={submitting}
                    >
                      ➕ Add Arabic
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Arabic inputs */}
            {showArabicInputs && (
              <div>
                <label className="block mt-6 mb-1 text-sm font-medium text-gray-700">
                  العنوان (Arabic)
                </label>
                <input
                  type="text"
                  value={titleAr}
                  onChange={(e) => setTitleAr(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded text-right"
                  dir="rtl"
                  disabled={submitting}
                />
                <label className="block mt-3 mb-1 text-sm font-medium text-gray-700">
                  المحتوى (Arabic)
                </label>
                <Editor
                  apiKey="id1t55yki03yhd9cd2sfx56aeij4385wwmtsrgv0cggzbe94"
                  value={contentAr}
                  onEditorChange={setContentAr}
                  init={{ ...editorInit, directionality: "rtl" }}
                  disabled={submitting}
                />
              </div>
            )}

            {/* Image Upload */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <label className="block mb-2 text-sm font-semibold text-gray-800">
                Blog Image {editingBlogId ? "(leave empty to keep)" : ""}
              </label>
              <div className="relative flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-blue-400 transition-colors duration-200">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  disabled={submitting}
                />
                <span className="text-sm text-gray-500">
                  Click to upload an image
                </span>
              </div>

              {imagePreview && (
                <div className="mt-4">
                  <p className="text-sm text-gray-600 mb-1">Preview:</p>
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full max-h-64 object-cover rounded-md border border-gray-300 shadow-md"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              className="mt-4 px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition disabled:opacity-50"
              disabled={submitting}
            >
              {submitting
                ? editingBlogId
                  ? "Submitting..."
                  : "Submitting..."
                : editingBlogId
                  ? "✏️ Update Blog"
                  : "✅ Submit Blog"}
            </button>
          </form>
        )}
        {loading && (
          <div className="flex justify-center items-center my-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-600"></div>
          </div>
        )}
        {!loading && blogs.length === 0 && (
          <p className="text-center text-gray-500 my-10 text-lg">
            No blogs found.
          </p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {blogs.map((blog) => {
            const hasEnglish =
              blog.title?.en?.trim() && blog.content?.en?.trim();
            const hasArabic =
              blog.title?.ar?.trim() && blog.content?.ar?.trim();

            return (
              <div
                key={blog._id}
                className="bg-white shadow-md rounded-lg overflow-hidden flex flex-col"
              >
                {blog.image && (
                  <img
                    src={`https://api.ammarulhoque.com${blog.image}`}
                    alt={
                      blog.title?.bn ||
                      blog.title?.en ||
                      blog.title?.ar ||
                      "Blog Image"
                    }
                    className="w-full h-64 object-cover"
                  />
                )}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">
                      {blog.title?.bn || blog.title?.en || blog.title?.ar}
                    </h3>
                    <p className="text-sm text-gray-500 italic mb-2">
                      Category: {blog?.category}
                    </p>
                    <p className="text-gray-700 mb-4">
                      {stripHtml(
                        blog.content?.bn ||
                          blog.content?.en ||
                          blog.content?.ar ||
                          "",
                      ).slice(0, 120)}
                      ...
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {/* Show Add English button only if English content missing */}
                      {!hasEnglish && (
                        <button
                          onClick={() =>
                            handleEditClick(blog, { en: true, ar: false })
                          }
                          className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded hover:bg-blue-200 transition"
                        >
                          ➕ Add English
                        </button>
                      )}
                      {/* Show Add Arabic button only if Arabic content missing AND English content exists */}
                      {hasEnglish && !hasArabic && (
                        <button
                          onClick={() =>
                            handleEditClick(blog, { en: false, ar: true })
                          }
                          className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded hover:bg-green-200 transition"
                        >
                          ➕ Add Arabic
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() =>
                        handleEditClick(blog, { en: true, ar: true })
                      }
                      className="flex-1 px-3 py-1 bg-yellow-500 text-white text-sm rounded hover:bg-yellow-600 transition"
                      disabled={submitting}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(blog._id)}
                      className="flex-1 px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition"
                      disabled={deletingId === blog._id}
                    >
                      {deletingId === blog._id ? "Deleting..." : "🗑 Delete"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BlogSection;
