"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";

const API = "https://api.ammarulhoque.com/SingUpAdmin/courses";

const categories = [
  "তফসির",
  "ফরযে আইন",
  "ফিকহ",
  "ইসলামী আকিদা",
  "ইতিহাস",
  "হাদিস",
  "মতবাদ",
  "স্কিল ডেভলাপমেন্ট",
  "সিয়ার সিরিজ",
  "কোরআন শিক্ষা",
  "সূরা তিলাওয়াত",
  "দোয়া ও যিকর",
  "আরবি ভাষা",
  "ফিকহুল ইবাদাত",
  "ইসলামী সাহিত্য",
  "ইসলামী ফিকহ",
  "কুরআন তেলাওয়াত ও তাজভীদ",
  "ইসলামী শরীয়ত",
  "সীরাত নববী",
  "ইসলামী জীবনধারা",
];

const CourseManagement = () => {
  const [showForm, setShowForm] = useState(false);
  const [courses, setCourses] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    titleBn: "",
    titleEn: "",
    titleAr: "",
    instructorBn: "",
    instructorEn: "",
    instructorAr: "",
    pricing: "",
    discountPrice: "",
    lessonHours: "",
    totalLessons: "",
    type: "recorded",
    videoLink: "",
    language: "",
    category: "", // new category field
  });

  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState("");

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await axios.get(API);
      setCourses(res.data);
      setIsLoading(false);
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to fetch courses", "error");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBannerChange = (e) => {
    const file = e.target.files[0];
    setBannerFile(file);
    if (file) {
      setBannerPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (bannerFile) {
        data.append("banner", bannerFile);
      }

      if (formData._id) {
        await axios.put(`${API}/${formData._id}`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        Swal.fire("Updated", "Course updated successfully", "success");
      } else {
        await axios.post(API, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        Swal.fire("Success", "Course added successfully", "success");
      }

      setFormData({
        titleBn: "",
        titleEn: "",
        titleAr: "",
        instructorBn: "",
        instructorEn: "",
        instructorAr: "",
        pricing: "",
        discountPrice: "",
        lessonHours: "",
        totalLessons: "",
        type: "recorded",
        videoLink: "",
        language: "",
        category: "",
      });
      setBannerFile(null);
      setBannerPreview("");
      setShowForm(false);
      fetchCourses();
    } catch (err) {
      console.error(err.message);
      Swal.fire("Error", "Failed to save course", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: "This will delete the course permanently.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });

    if (!confirm.isConfirmed) return;

    try {
      setDeletingId(id);
      await axios.delete(`${API}/${id}`);
      Swal.fire("Deleted!", "Course deleted.", "success");
      fetchCourses();
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to delete course", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const handleEdit = (course) => {
    setFormData(course);
    setBannerPreview(`https://api.ammarulhoque.com/${course.banner}`);
    setShowForm(true);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-blue-600">
          📚 Course Management
        </h2>
        <button
          onClick={() => {
            setShowForm((v) => !v);
            if (showForm) {
              setFormData({
                titleBn: "",
                titleEn: "",
                titleAr: "",
                instructorBn: "",
                instructorEn: "",
                instructorAr: "",
                pricing: "",
                discountPrice: "",
                lessonHours: "",
                totalLessons: "",
                type: "recorded",
                videoLink: "",
                language: "",
                category: "",
              });
              setBannerFile(null);
              setBannerPreview("");
            }
          }}
          className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded shadow"
        >
          {showForm ? "Close Form" : "➕ Add Course"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-lg shadow-lg space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <input
              name="titleBn"
              value={formData.titleBn}
              onChange={handleInputChange}
              placeholder="Course Title (Bangla)"
              className="border rounded px-4 py-2"
              required
            />
            <input
              name="titleEn"
              value={formData.titleEn}
              onChange={handleInputChange}
              placeholder="Course Title (English)"
              className="border rounded px-4 py-2"
            />
            <input
              dir="rtl"
              name="titleAr"
              value={formData.titleAr}
              onChange={handleInputChange}
              placeholder="Course Title (Arabic)"
              className="border rounded px-4 py-2 text-right"
            />
            <input
              name="instructorBn"
              value={formData.instructorBn}
              onChange={handleInputChange}
              placeholder="Instructor Name (Bangla)"
              className="border rounded px-4 py-2"
            />
            <input
              name="instructorEn"
              value={formData.instructorEn}
              onChange={handleInputChange}
              placeholder="Instructor Name (English)"
              className="border rounded px-4 py-2"
            />
            <input
              dir="rtl"
              name="instructorAr"
              value={formData.instructorAr}
              onChange={handleInputChange}
              placeholder="Instructor Name (Arabic)"
              className="border rounded px-4 py-2 text-right"
            />
            <input
              name="pricing"
              type="number"
              value={formData.pricing}
              onChange={handleInputChange}
              placeholder="Price (BDT)"
              className="border rounded px-4 py-2"
            />
            <input
              name="discountPrice"
              type="number"
              value={formData.discountPrice}
              onChange={handleInputChange}
              placeholder="Discount Price (BDT)"
              className="border rounded px-4 py-2"
            />
            <input
              name="lessonHours"
              value={formData.lessonHours}
              onChange={handleInputChange}
              placeholder="Lesson Hours"
              className="border rounded px-4 py-2"
            />
            <input
              name="totalLessons"
              type="number"
              value={formData.totalLessons}
              onChange={handleInputChange}
              placeholder="Total Lessons"
              className="border rounded px-4 py-2"
            />
            <select
              name="type"
              value={formData.type}
              onChange={handleInputChange}
              className="border rounded px-4 py-2"
            >
              <option value="recorded">Recorded</option>
              <option value="live">Live</option>
            </select>
            <input
              name="videoLink"
              value={formData.videoLink}
              onChange={handleInputChange}
              placeholder="Course Link"
              className="border rounded px-4 py-2"
            />
            <select
              name="language"
              value={formData.language}
              onChange={handleInputChange}
              className="border rounded px-4 py-2"
            >
              <option value="">Select Course Language</option>
              <option value="bangla">Bangla</option>
              <option value="english">English</option>
              <option value="arabic">Arabic</option>
            </select>

            {/* Category dropdown */}
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className="border rounded px-4 py-2"
              required
            >
              <option value="">Select Course Category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div>
              <label className="text-sm font-semibold block mb-1">
                Course Banner (Upload)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleBannerChange}
                className="border rounded px-4 py-2 w-full"
              />
              {bannerPreview && (
                <img
                  src={bannerPreview}
                  alt="Banner Preview"
                  className="mt-2 h-32 object-cover rounded"
                />
              )}
            </div>
          </div>

          <button
            type="submit"
            className="bg-green-600 hover:bg-green-700 text-white py-2 px-6 rounded shadow"
          >
            {isSubmitting
              ? formData._id
                ? "Updating..."
                : "Adding..."
              : formData._id
                ? "Update Course"
                : "Add Course"}
          </button>
        </form>
      )}

      {isLoading ? (
        <div className="flex justify-center mt-20">
          <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.length === 0 && (
            <p className="text-center text-gray-500 col-span-full">
              No courses found.
            </p>
          )}
          {courses.map((course) => (
            <div
              key={course._id}
              className="bg-white rounded shadow p-4 flex flex-col"
            >
              {course.banner && (
                <img
                  src={`https://api.ammarulhoque.com${course.banner}`}
                  alt="Banner"
                  className="h-40 w-full object-cover rounded"
                />
              )}
              <h3 className="mt-3 text-xl font-semibold">{course.titleEn}</h3>
              <p className="text-sm text-gray-700">👨‍🏫 {course.instructorEn}</p>
              <p className="text-sm">
                💵 Price:{" "}
                <span className="line-through text-red-500 mr-2">
                  {course.pricing}৳
                </span>
                <span className="font-bold">{course.discountPrice}৳</span>
              </p>
              <p className="text-sm">
                🕒 {course.lessonHours} Hours / 🎓 {course.totalLessons} Lessons
              </p>
              <p className="text-sm">📹 Type: {course.type}</p>
              <p className="text-sm">🌐 Language: {course.language}</p>
              <p className="text-sm font-semibold mt-1">
                📚 Category: {course.category}
              </p>
              {course.videoLink && (
                <a
                  href={course.videoLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline mt-1"
                >
                  Course Link
                </a>
              )}
              <div className="mt-auto flex gap-3 pt-4">
                <button
                  onClick={() => handleEdit(course)}
                  className="bg-yellow-400 hover:bg-yellow-500 text-white py-1 px-3 rounded"
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDelete(course._id)}
                  className="bg-red-600 hover:bg-red-700 text-white py-1 px-3 rounded"
                >
                  {deletingId === course._id ? "Deleting..." : "🗑️ Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CourseManagement;
