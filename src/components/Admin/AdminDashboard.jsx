"use client";

import { useEffect, useState } from "react";
import {
  FaBlogger,
  FaBook,
  FaChalkboardTeacher,
  FaVideo,
} from "react-icons/fa";
import { ImSpinner9 } from "react-icons/im";
import { MdRateReview } from "react-icons/md";

const API_BASE = "https://api.ammarulhoque.com/SingUpAdmin";

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    blogs: 0,
    books: 0,
    videos: 0,
    courses: 0,
    reviews: 0,
  });

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const [blogsRes, booksRes, videosRes, coursesRes, reviewsRes] =
          await Promise.all([
            fetch(`${API_BASE}/blogs/count`),
            fetch(`${API_BASE}/get-books/count`),
            fetch(`${API_BASE}/videos/count`),
            fetch(`${API_BASE}/courses/count`),
            fetch(`${API_BASE}/reviews/count`),
          ]);

        const blogsData = await blogsRes.json();
        const booksData = await booksRes.json();
        const videosData = await videosRes.json();
        const coursesData = await coursesRes.json();
        const reviewsData = await reviewsRes.json();

        setStats({
          blogs: blogsData.totalBlogs || 0,
          books: booksData.totalBooks || 0,
          videos: videosData.totalVideos || 0,
          courses: coursesData.totalCourses || 0,
          reviews: reviewsData.totalReviews || 0,
        });
      } catch (err) {
        console.error("Failed to fetch counts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCounts();
  }, []);

  return (
    <div className="p-6 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">
        Admin Dashboard
      </h1>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <ImSpinner9 className="animate-spin text-5xl text-blue-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            icon={<FaBlogger className="text-4xl text-orange-500" />}
            label="Total Blogs"
            count={stats.blogs}
          />
          <StatCard
            icon={<FaBook className="text-4xl text-green-600" />}
            label="Total Books"
            count={stats.books}
          />
          <StatCard
            icon={<FaVideo className="text-4xl text-red-500" />}
            label="Total Videos"
            count={stats.videos}
          />
          <StatCard
            icon={<FaChalkboardTeacher className="text-4xl text-blue-600" />}
            label="Total Courses"
            count={stats.courses}
          />
          <StatCard
            icon={<MdRateReview className="text-4xl text-purple-600" />}
            label="Total Reviews"
            count={stats.reviews}
          />
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon, label, count }) => (
  <div className="bg-white rounded-2xl shadow-md p-6 flex items-center space-x-4 hover:shadow-xl transition">
    {icon}
    <div>
      <p className="text-lg font-semibold">{label}</p>
      <p className="text-2xl font-bold">{count}</p>
    </div>
  </div>
);

export default AdminDashboard;
