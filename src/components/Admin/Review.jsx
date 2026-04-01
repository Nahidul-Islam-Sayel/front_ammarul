import axios from "axios";
import { useEffect, useState } from "react";
import {
  FaCommentDots,
  FaEdit,
  FaPlus,
  FaTrash,
  FaUserCircle,
  FaVenus,
} from "react-icons/fa";
import Swal from "sweetalert2";

const API = "https://api.ammarulhoque.com/SingUpAdmin/reviews";

const Review = () => {
  const [reviews, setReviews] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: "", comment: "", gender: "Female" });
  const [loading, setLoading] = useState(false);
  const [deleteLoadingId, setDeleteLoadingId] = useState(null);
  const [expandedReviews, setExpandedReviews] = useState({});

  const fetchReviews = async () => {
    try {
      const res = await axios.get(API);
      setReviews(res.data);
    } catch (err) {
      Swal.fire("Error", "Failed to fetch reviews", "error");
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingId) {
        await axios.put(`${API}/${editingId}`, form);
        Swal.fire("Success", "Review updated successfully", "success");
      } else {
        await axios.post(API, form);
        Swal.fire("Success", "Review added successfully", "success");
      }
      fetchReviews();
      setForm({ name: "", comment: "", gender: "Female" });
      setEditingId(null);
      setShowForm(false);
    } catch (err) {
      Swal.fire("Error", "Failed to submit review", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });

    if (confirm.isConfirmed) {
      setDeleteLoadingId(id);
      try {
        await axios.delete(`${API}/${id}`);
        Swal.fire("Deleted!", "Your review has been deleted.", "success");
        fetchReviews();
      } catch (err) {
        Swal.fire("Error", "Failed to delete review", "error");
      } finally {
        setDeleteLoadingId(null);
      }
    }
  };

  const handleEdit = (review) => {
    setForm({
      name: review.name,
      comment: review.comment,
      gender: review.gender,
    });
    setEditingId(review._id);
    setShowForm(true);
  };

  const toggleExpanded = (id) => {
    setExpandedReviews((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="max-w-3xl mx-auto mt-12 p-6 bg-white rounded-2xl shadow-lg border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-blue-600"> Review Section</h2>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setForm({ name: "", comment: "", gender: "Female" });
            setEditingId(null);
          }}
          className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-xl hover:bg-blue-600"
          disabled={loading}
        >
          <FaPlus /> {showForm ? "Cancel" : "Add New Review"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="space-y-4 mb-10">
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Your name"
            className="w-full px-4 py-2 border rounded-xl"
            required
            disabled={loading}
          />
          <textarea
            name="comment"
            value={form.comment}
            onChange={handleChange}
            placeholder="Your comment"
            rows={3}
            className="w-full px-4 py-2 border rounded-xl"
            required
            disabled={loading}
          />
          <select
            name="gender"
            value={form.gender}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-xl"
            disabled={loading}
          >
            <option value="Female">Female</option>
            <option value="Male">Male</option>
          </select>
          <button
            type="submit"
            className="w-full bg-green-500 text-white py-2 rounded-xl hover:bg-green-600 disabled:opacity-70"
            disabled={loading}
          >
            {loading
              ? editingId
                ? "Updating..."
                : "Adding..."
              : editingId
                ? "Update Review"
                : "Submit Review"}
          </button>
        </form>
      )}

      <h3 className="text-2xl font-semibold text-gray-700 mb-4">
        Previous Reviews
      </h3>
      {reviews.length === 0 ? (
        <p className="text-gray-500 italic">Loading....</p>
      ) : (
        reviews.map((rev) => (
          <div
            key={rev._id}
            className="flex justify-between items-start bg-blue-50 p-4 rounded-xl mb-4 border-l-4 border-blue-400"
          >
            <div className="flex gap-3">
              <FaUserCircle className="text-4xl text-blue-400" />
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-bold text-blue-700">{rev.name}</p>
                  {rev.gender === "Female" && (
                    <FaVenus className="text-pink-500" />
                  )}
                </div>
                <div className="text-gray-700 mt-1 flex items-start gap-2">
                  <FaCommentDots className="mt-1 text-gray-500" />
                  <div>
                    {rev.comment.length > 100 ? (
                      <>
                        {expandedReviews[rev._id]
                          ? rev.comment
                          : `${rev.comment.slice(0, 100)}...`}
                        <button
                          onClick={() => toggleExpanded(rev._id)}
                          className="text-blue-500 ml-2 text-sm hover:underline"
                        >
                          {expandedReviews[rev._id] ? "See less" : "See more"}
                        </button>
                      </>
                    ) : (
                      rev.comment
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-3 text-xl text-gray-600">
              <button
                onClick={() => handleEdit(rev)}
                title="Edit"
                disabled={loading}
                className={loading ? "opacity-50 cursor-not-allowed" : ""}
              >
                <FaEdit className="hover:text-blue-600" />
              </button>
              <button
                onClick={() => handleDelete(rev._id)}
                title="Delete"
                disabled={deleteLoadingId === rev._id}
                className={
                  deleteLoadingId === rev._id
                    ? "opacity-50 cursor-not-allowed"
                    : "hover:text-red-500"
                }
              >
                {deleteLoadingId === rev._id ? "Deleting..." : <FaTrash />}
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Review;
