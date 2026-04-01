"use client"; // Only needed if using Next.js App Router and this component runs on client side

import { useEffect, useState } from "react";

const Consultation = () => {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this consultation?"))
      return;
    try {
      const response = await fetch(
        `https://api.ammarulhoque.com/SingUpAdmin/deleteschedule/${id}`,
        {
          method: "DELETE",
        },
      );

      // Check if the response is in JSON format
      if (!response.ok) {
        const errorMessage = await response.text(); // Read the response as text if it's not JSON
        throw new Error(errorMessage);
      }

      const result = await response.json(); // Parse JSON if response is okay
      setConsultations((prev) => prev.filter((c) => c._id !== id));
      alert("Consultation deleted successfully!");
    } catch (error) {
      console.error("Error deleting consultation:", error);
      alert("Error deleting consultation: " + error.message);
    }
  };

  useEffect(() => {
    const fetchConsultationsData = async () => {
      setLoading(true);

      try {
        const response = await fetch(
          "https://api.ammarulhoque.com/SingUpAdmin/getschedules",
        );
        const data = await response.json();

        console.log("Fetched Consultations:", data);
        setConsultations(data);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load consultation data.");
      } finally {
        setLoading(false);
      }
    };

    fetchConsultationsData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="mb-6 text-3xl font-bold">Consultations</h1>

      {/* Show Loading Spinner */}
      {loading && (
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-16 w-16 animate-spin rounded-full border-t-4 border-blue-500"></div>
        </div>
      )}

      {/* Show Error Message */}
      {error && (
        <div className="rounded-lg bg-red-100 p-4 text-center text-red-600">
          {error}
        </div>
      )}

      {/* Show Consultation List */}
      {!loading && !error && (
        <div className="overflow-x-auto rounded-lg bg-white shadow-md">
          <table className="min-w-full table-auto">
            <thead>
              <tr className="bg-gray-200 text-left">
                <th className="px-4 py-2">Topic</th>
                <th className="px-4 py-2">Date</th>
                <th className="px-4 py-2">My Time</th>
                <th className="px-4 py-2">Client Time</th>
                <th className="px-4 py-2">Meeting Platform</th>
                <th className="px-4 py-2">Email</th>
                <th className="px-4 py-2">Phone</th>
                <th className="px-4 py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {consultations?.map((consultation, index) => (
                <tr
                  key={consultation?._id || index}
                  className="border-b transition hover:bg-gray-50"
                >
                  <td className="px-4 py-2">{consultation?.description}</td>
                  <td className="px-4 py-2">{consultation?.date}</td>
                  <td className="px-4 py-2">{consultation?.convertedTime}</td>
                  <td className="px-4 py-2">{consultation?.time}</td>
                  <td className="px-4 py-2">{consultation?.meetingPlatform}</td>
                  <td className="px-4 py-2">{consultation?.email}</td>
                  <td className="px-4 py-2">{consultation?.phone}</td>

                  <td className="px-4 py-2">
                    <button
                      onClick={() => handleDelete(consultation?._id)}
                      className="rounded bg-red-500 px-3 py-1 text-white hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Consultation;
