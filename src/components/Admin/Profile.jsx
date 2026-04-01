"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";

const API_BASE = "https://api.ammarulhoque.com/SingUpAdmin/profiles";

const Profile = () => {
  const [profiles, setProfiles] = useState([]);
  const [originalProfiles, setOriginalProfiles] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_BASE);
      const data = await res.json();
      const mapped = data.map((p) => ({
        _id: p._id,
        iconFile: null,
        iconPreview: p.iconUrl || null,
        link: p.link,
      }));
      setProfiles(mapped);
      setOriginalProfiles(mapped);
    } catch (err) {
      console.error("Failed to fetch profiles:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleIconChange = (index, e) => {
    const file = e.target.files[0];
    if (file) {
      const newProfiles = [...profiles];
      newProfiles[index].iconFile = file;
      newProfiles[index].iconPreview = URL.createObjectURL(file);
      setProfiles(newProfiles);
    }
  };

  const handleLinkChange = (index, e) => {
    const newProfiles = [...profiles];
    newProfiles[index].link = e.target.value;
    setProfiles(newProfiles);
  };

  const addProfile = () => {
    setProfiles([...profiles, { iconFile: null, iconPreview: null, link: "" }]);
    setEditingIndex(profiles.length); // new added index
  };

  const removeProfile = (index) => {
    if (profiles[index]._id) {
      Swal.fire({
        title: "Are you sure?",
        text: "This profile will be deleted permanently!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, delete it!",
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            const res = await fetch(`${API_BASE}/${profiles[index]._id}`, {
              method: "DELETE",
            });
            if (!res.ok) throw new Error("Failed to delete");
            Swal.fire("Deleted!", "Profile has been deleted.", "success");
            const newProfiles = profiles.filter((_, i) => i !== index);
            setProfiles(newProfiles);
            setOriginalProfiles(newProfiles);
            if (editingIndex === index) setEditingIndex(null);
          } catch (error) {
            Swal.fire("Error!", error.message, "error");
          }
        }
      });
    } else {
      // Unsaved profile just remove locally
      const newProfiles = profiles.filter((_, i) => i !== index);
      setProfiles(newProfiles);
      setOriginalProfiles(newProfiles);
      if (editingIndex === index) setEditingIndex(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    for (let i = 0; i < profiles.length; i++) {
      if (!profiles[i].link.trim()) {
        Swal.fire(
          "Validation Error",
          `Link is required for profile #${i + 1}`,
          "error",
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      for (let i = 0; i < profiles.length; i++) {
        const p = profiles[i];
        const formData = new FormData();
        formData.append("link", p.link);
        if (p.iconFile) {
          formData.append("icon", p.iconFile);
        }

        if (p._id) {
          const res = await fetch(`${API_BASE}/${p._id}`, {
            method: "PUT",
            body: formData,
          });
          if (!res.ok) throw new Error("Failed to update profile");
          const data = await res.json();
          profiles[i] = {
            _id: data._id,
            link: data.link,
            iconFile: null,
            iconPreview: data.iconUrl || null,
          };
        } else {
          const res = await fetch(API_BASE, {
            method: "POST",
            body: formData,
          });
          if (!res.ok) throw new Error("Failed to create profile");
          const data = await res.json();
          profiles[i] = {
            _id: data._id,
            link: data.link,
            iconFile: null,
            iconPreview: data.iconUrl || null,
          };
        }
      }
      setProfiles([...profiles]);
      setOriginalProfiles([...profiles]);
      setEditingIndex(null);
      Swal.fire("Success", "Profiles saved successfully!", "success");
    } catch (error) {
      Swal.fire("Error", error.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Cancel discards changes and resets current profiles to original from backend
  const handleCancelEdit = () => {
    setProfiles([...originalProfiles]);
    setEditingIndex(null);
  };

  const handleEditClick = (index) => {
    setEditingIndex(index);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow-lg">
        <h2 className="text-3xl font-bold mb-6 text-gray-800 border-b-4 border-blue-500 inline-block pb-1">
          Manage Profiles
        </h2>

        {loading ? (
          <p className="text-center py-10">Loading profiles...</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {profiles.map((profile, index) => {
              const isEditing = editingIndex === index;

              return (
                <div
                  key={index}
                  className={`flex items-center space-x-4 border p-4 rounded-lg shadow-sm bg-gray-100 ${
                    isEditing ? "border-blue-500" : ""
                  }`}
                >
                  <div className="flex flex-col items-center">
                    {isEditing ? (
                      <>
                        <label
                          htmlFor={`icon-upload-${index}`}
                          className="cursor-pointer rounded-full border-2 border-dashed border-gray-400 p-1 w-20 h-20 flex items-center justify-center hover:border-blue-600 transition"
                          title="Upload Icon"
                        >
                          {profile.iconPreview ? (
                            <img
                              src={profile.iconPreview}
                              alt="icon preview"
                              className="rounded-full w-18 h-18 object-cover"
                            />
                          ) : (
                            <span className="text-gray-400 text-4xl select-none">
                              +
                            </span>
                          )}
                        </label>
                        <input
                          id={`icon-upload-${index}`}
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleIconChange(index, e)}
                          className="hidden"
                        />
                      </>
                    ) : profile.iconPreview ? (
                      <img
                        src={profile.iconPreview}
                        alt="icon"
                        className="rounded-full w-20 h-20 object-cover"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gray-300 flex items-center justify-center text-3xl text-gray-400">
                        ?
                      </div>
                    )}
                  </div>

                  {isEditing ? (
                    <input
                      type="url"
                      placeholder="Enter profile link (https://...)"
                      value={profile.link}
                      onChange={(e) => handleLinkChange(index, e)}
                      className="flex-grow px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                      required
                      disabled={submitting}
                    />
                  ) : (
                    <a
                      href={profile.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-grow text-blue-700 underline break-all"
                    >
                      {profile.link}
                    </a>
                  )}

                  <div className="flex flex-col space-y-1">
                    {isEditing ? (
                      <>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition"
                        >
                          {submitting ? "Saving..." : "Save"}
                        </button>
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          disabled={submitting}
                          className="px-3 py-1 bg-gray-400 text-white rounded hover:bg-gray-500 transition"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleEditClick(index)}
                          className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => removeProfile(index)}
                          className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={addProfile}
              className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
              disabled={submitting}
            >
              + Add Profile
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Profile;
