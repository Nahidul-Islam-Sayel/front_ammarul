import { useState } from "react";
import { FaBars, FaTimes } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import AdminDashboard from "./AdminDashboard";
import BannerManager from "./BannerManage";
import BlogSection from "./BlogSection";
import Books from "./Books";
import Course from "./Course";
import Review from "./Review";
import VideoManagement from "./VideoManagement";

const AdminHome = () => {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const tabs = [
    { name: "Dashboard", icon: "🏠", color: "from-blue-500 to-blue-600" },
    {
      name: "Book Management",
      icon: "📚",
      color: "from-green-500 to-green-600",
    },
    {
      name: "Blog Management",
      icon: "📝",
      color: "from-purple-500 to-purple-600",
    },
    {
      name: "Banner Management",
      icon: "📝",
      color: "from-purple-500 to-purple-600",
    },
    { name: "Video Management", icon: "🎥", color: "from-red-500 to-red-600" },
    {
      name: "Course Management",
      icon: "🏫",
      color: "from-yellow-500 to-yellow-600",
    },
    {
      name: "Review Management",
      icon: "🗨️",
      color: "from-pink-500 to-pink-600",
    },
  ];

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-gradient-to-br from-gray-50 via-white to-gray-100">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 transform ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } w-72 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-gray-100 shadow-2xl transition-transform duration-300 ease-in-out md:relative md:block md:translate-x-0`}
      >
        {/* Sidebar Header */}
        <div className="relative p-6 text-center border-b border-gray-700">
          <div className="absolute top-4 right-4 w-16 h-16 bg-green-500/10 rounded-full blur-xl"></div>
          <div className="relative">
            <div className="inline-block px-4 py-2 bg-green-500/20 rounded-full mb-3">
              <span className="text-xs font-semibold text-green-400">
                Admin Portal
              </span>
            </div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-yellow-400 bg-clip-text text-transparent">
              Control Panel
            </h2>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4">
          <ul className="space-y-2">
            {tabs.map((tab) => (
              <li key={tab.name}>
                <button
                  className={`w-full text-left cursor-pointer p-4 rounded-xl transition-all duration-300 transform hover:scale-105 ${
                    activeTab === tab.name
                      ? "bg-gradient-to-r from-green-500/20 to-yellow-500/20 border-2 border-green-500/50 shadow-lg shadow-green-500/20"
                      : "hover:bg-gray-700/50 border-2 border-transparent"
                  }`}
                  onClick={() => {
                    setActiveTab(tab.name);
                    setIsSidebarOpen(false);
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{tab.icon}</span>
                    <span className="font-medium">{tab.name}</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Sidebar Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-700 bg-gray-900/50 backdrop-blur-sm">
          <div className="flex justify-around text-center text-xs">
            <div>
              <div className="font-bold text-green-400">Secure</div>
              <div className="text-gray-400">Access</div>
            </div>
            <div>
              <div className="font-bold text-green-400">24/7</div>
              <div className="text-gray-400">Online</div>
            </div>
            <div>
              <div className="font-bold text-green-400">Safe</div>
              <div className="text-gray-400">Data</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex flex-1 flex-col">
        {/* Top Navbar */}
        <header className="bg-white/80 backdrop-blur-md shadow-lg border-b border-gray-200 sticky top-0 z-30">
          <div className="flex items-center justify-between p-4 md:px-8">
            <div className="flex items-center gap-4">
              <button
                className="text-2xl text-gray-700 hover:text-green-600 transition-colors md:hidden"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              >
                {isSidebarOpen ? <FaTimes /> : <FaBars />}
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-yellow-400 rounded-xl flex items-center justify-center shadow-lg">
                  <span className="text-xl">
                    {tabs.find((tab) => tab.name === activeTab)?.icon}
                  </span>
                </div>
                <div>
                  <div className="text-xs text-gray-500 font-medium">
                    Current Section
                  </div>
                  <div className="text-lg font-bold text-gray-800">
                    {activeTab}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-green-50 rounded-full">
                <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  A
                </div>
                <span className="font-semibold text-gray-700">Admin</span>
              </div>
              <button
                onClick={logout}
                className="rounded-xl bg-gradient-to-r from-red-500 to-red-600 px-4 py-2 text-white font-semibold transition-all hover:shadow-lg hover:scale-105 active:scale-95"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 p-4 md:p-8">
          <div className="relative">
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-green-100 rounded-full opacity-30 blur-3xl -z-10"></div>
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-yellow-100 rounded-full opacity-30 blur-3xl -z-10"></div>

            {/* Content Container */}
            <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl p-6 md:p-8 min-h-[calc(100vh-12rem)]">
              {activeTab === "Dashboard" && <AdminDashboard />}
              {activeTab === "Book Management" && <Books />}
              {activeTab === "Blog Management" && <BlogSection />}
              {activeTab === "Banner Management" && <BannerManager />}
              {activeTab === "Video Management" && <VideoManagement />}
              {activeTab === "Course Management" && <Course />}
              {activeTab === "Review Management" && <Review />}
              {activeTab === "Settings" && <Settings />}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

// Dummy Component
const Settings = () => (
  <div className="text-center py-12">
    <h3 className="text-2xl font-bold text-gray-800">Admin Settings</h3>
    <p className="text-gray-600 mt-2">Configure your admin preferences here</p>
  </div>
);

export default AdminHome;
