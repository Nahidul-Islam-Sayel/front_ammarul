"use client";

import { useEffect, useState } from "react";
import { ImSpinner9 } from "react-icons/im";
import Swal from "sweetalert2";

const AdminBannerManager = () => {
  const [bannerData, setBannerData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    nameBn: "",
    nameEn: "",
    nameAr: "",
    designationBn: "",
    designationEn: "",
    designationAr: "",
    messageBn: "",
    messageEn: "",
    messageAr: "",
    books: "",
    lectures: "",
    programs: "",
    students: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const API_BASE = "https://api.ammarulhoque.com";

  useEffect(() => {
    fetchBannerData();
  }, []);

  const fetchBannerData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/SingUpAdmin/banner`);

      if (res.ok) {
        const data = await res.json();
        setBannerData(data);
        setFormData({
          nameBn: data.name?.bn || "",
          nameEn: data.name?.en || "",
          nameAr: data.name?.ar || "",
          designationBn: data.designation?.bn || "",
          designationEn: data.designation?.en || "",
          designationAr: data.designation?.ar || "",
          messageBn: data.message?.bn || "",
          messageEn: data.message?.en || "",
          messageAr: data.message?.ar || "",
          books: data.stats?.books || "50",
          lectures: data.stats?.lectures || "100",
          programs: data.stats?.programs || "10",
          students: data.stats?.students || "20000",
        });
        setImagePreview(
          data.image
            ? data.image.startsWith("http")
              ? data.image
              : `${API_BASE}${data.image}`
            : null,
        );
      }
    } catch (error) {
      console.error("Error fetching banner:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.nameBn.trim() ||
      !formData.designationBn.trim() ||
      !formData.messageBn.trim()
    ) {
      Swal.fire({
        icon: "warning",
        title: "Required Fields",
        text: "Bangla name, designation and message are required",
      });
      return;
    }

    setSubmitting(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("nameBn", formData.nameBn);
      formDataToSend.append("nameEn", formData.nameEn);
      formDataToSend.append("nameAr", formData.nameAr);
      formDataToSend.append("designationBn", formData.designationBn);
      formDataToSend.append("designationEn", formData.designationEn);
      formDataToSend.append("designationAr", formData.designationAr);
      formDataToSend.append("messageBn", formData.messageBn);
      formDataToSend.append("messageEn", formData.messageEn);
      formDataToSend.append("messageAr", formData.messageAr);
      formDataToSend.append("books", formData.books);
      formDataToSend.append("lectures", formData.lectures);
      formDataToSend.append("programs", formData.programs);
      formDataToSend.append("students", formData.students);

      if (imageFile) {
        formDataToSend.append("image", imageFile);
      }

      const res = await fetch(`${API_BASE}/SingUpAdmin/banner`, {
        method: "PUT",
        body: formDataToSend,
      });

      if (res.ok) {
        const data = await res.json();
        setBannerData(data.banner);
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: "Banner updated successfully!",
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to update banner");
      }
    } catch (error) {
      console.error("Error updating banner:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || "Failed to update banner",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <ImSpinner9 className="animate-spin text-4xl text-green-600" />
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800">
            Banner Management
          </h2>
          <p className="text-gray-600">
            Update the main banner content and image
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 bg-white p-6 rounded-xl shadow-lg border"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Bangla Section */}
            <div className="space-y-4">
              <h4 className="font-semibold text-green-700 border-b pb-2">
                বাংলা <span className="text-red-500">*</span>
              </h4>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  নাম
                </label>
                <input
                  type="text"
                  name="nameBn"
                  value={formData.nameBn}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  required
                  placeholder="শেখ আহমেদ আল-সাঈদ"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  পদবী
                </label>
                <input
                  type="text"
                  name="designationBn"
                  value={formData.designationBn}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  required
                  placeholder="পণ্ডিত ও সংস্কারক"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  বার্তা
                </label>
                <textarea
                  name="messageBn"
                  value={formData.messageBn}
                  onChange={handleInputChange}
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  required
                  placeholder="আমার বার্তা: ..."
                />
              </div>
            </div>

            {/* English Section */}
            <div className="space-y-4">
              <h4 className="font-semibold text-blue-700 border-b pb-2">
                English
              </h4>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  name="nameEn"
                  value={formData.nameEn}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="Sheikh Ahmed El-Sayed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Designation
                </label>
                <input
                  type="text"
                  name="designationEn"
                  value={formData.designationEn}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="Scholar & Reformer"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message
                </label>
                <textarea
                  name="messageEn"
                  value={formData.messageEn}
                  onChange={handleInputChange}
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="My message: ..."
                />
              </div>
            </div>

            {/* Arabic Section */}
            <div className="space-y-4">
              <h4 className="font-semibold text-red-700 border-b pb-2 text-right">
                عربي
              </h4>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 text-right">
                  الاسم
                </label>
                <input
                  type="text"
                  name="nameAr"
                  value={formData.nameAr}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-right"
                  dir="rtl"
                  placeholder="الشيخ أحمد السيد"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 text-right">
                  المنصب
                </label>
                <input
                  type="text"
                  name="designationAr"
                  value={formData.designationAr}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-right"
                  dir="rtl"
                  placeholder="عالم ومصلح"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 text-right">
                  الرسالة
                </label>
                <textarea
                  name="messageAr"
                  value={formData.messageAr}
                  onChange={handleInputChange}
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-right"
                  dir="rtl"
                  placeholder="رسالتي: ..."
                />
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="border-t pt-6">
            <h4 className="font-semibold text-gray-800 mb-4">Statistics</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Books
                </label>
                <input
                  type="number"
                  name="books"
                  value={formData.books}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lectures
                </label>
                <input
                  type="number"
                  name="lectures"
                  value={formData.lectures}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Programs
                </label>
                <input
                  type="number"
                  name="programs"
                  value={formData.programs}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Students
                </label>
                <input
                  type="number"
                  name="students"
                  value={formData.students}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* Image Upload */}
          <div className="border-t pt-6">
            <h4 className="font-semibold text-gray-800 mb-4">Profile Image</h4>
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="flex-shrink-0">
                <img
                  src={
                    imagePreview ||
                    bannerData?.image ||
                    "https://ahmadalsayed.net/_next/image?url=%2Fhomepage%2Fprofile2.png&w=640&q=75"
                  }
                  alt="Profile Preview"
                  className="w-32 h-32 rounded-full object-cover border-4 border-gray-200"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload New Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
                {imageFile && (
                  <p className="mt-2 text-sm text-green-600">
                    Selected: {imageFile.name}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-4 pt-6 border-t">
            <button
              type="button"
              onClick={fetchBannerData}
              className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={submitting}
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <ImSpinner9 className="animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Banner"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminBannerManager;
