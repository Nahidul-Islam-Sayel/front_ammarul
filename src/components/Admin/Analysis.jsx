"use client"; // Only needed if using Next.js App Router and this component runs on client side
import { useEffect, useState } from "react";

const Analysis = () => {
  const [visits, setVisits] = useState([]);
  const [filteredVisits, setFilteredVisits] = useState([]);
  const [countryStats, setCountryStats] = useState({});

  // New states for custom filter
  const [filterNumber, setFilterNumber] = useState(""); // number input
  const [filterUnit, setFilterUnit] = useState("days"); // time unit
  const [searchCountry, setSearchCountry] = useState("");

  useEffect(() => {
    fetch("https://api.ammarulhoque.com/SingUpAdmin/visits")
      .then((res) => res.json())
      .then((data) => {
        setVisits(data);
      });
  }, []);

  useEffect(() => {
    filterData();
  }, [visits, filterNumber, filterUnit, searchCountry]);

  const filterData = () => {
    const now = new Date();

    // Convert filterNumber + filterUnit to milliseconds for comparison
    // If filterNumber is empty or zero, consider "all time" (no filtering)
    let msFilter = Infinity;
    if (filterNumber && !isNaN(filterNumber) && Number(filterNumber) > 0) {
      const n = Number(filterNumber);
      switch (filterUnit) {
        case "hours":
          msFilter = n * 60 * 60 * 1000;
          break;
        case "days":
          msFilter = n * 24 * 60 * 60 * 1000;
          break;
        case "weeks":
          msFilter = n * 7 * 24 * 60 * 60 * 1000;
          break;
        case "months":
          msFilter = n * 30 * 24 * 60 * 60 * 1000; // Approximate
          break;
        case "years":
          msFilter = n * 365 * 24 * 60 * 60 * 1000; // Approximate
          break;
        default:
          msFilter = Infinity;
      }
    }

    const filtered = visits.filter((visit) => {
      const visitTime = new Date(visit.timestamp);
      const diff = now - visitTime;

      const isInTimeRange = diff <= msFilter;
      const matchesCountry = searchCountry
        ? visit.country.toLowerCase().includes(searchCountry.toLowerCase())
        : true;

      return isInTimeRange && matchesCountry;
    });

    setFilteredVisits(filtered);

    // Country statistics
    const stats = {};
    filtered.forEach((visit) => {
      stats[visit.country] = (stats[visit.country] || 0) + 1;
    });
    setCountryStats(stats);
  };

  const uniqueVisitors = new Set(filteredVisits.map((v) => v.ip)).size;

  return (
    <div className="rounded-xl bg-white p-6 shadow-md">
      <h2 className="mb-4 text-2xl font-bold text-gray-800">
        Visitor Analysis
      </h2>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <input
          type="number"
          min="0"
          placeholder="Enter number"
          value={filterNumber}
          onChange={(e) => setFilterNumber(e.target.value)}
          className="w-24 rounded border p-2"
        />

        <select
          className="rounded border p-2"
          value={filterUnit}
          onChange={(e) => setFilterUnit(e.target.value)}
        >
          <option value="hours">Hours</option>
          <option value="days">Days</option>
          <option value="weeks">Weeks</option>
          <option value="months">Months</option>
          <option value="years">Years</option>
        </select>

        <input
          type="text"
          placeholder="Search by country..."
          className="rounded border p-2"
          onChange={(e) => setSearchCountry(e.target.value)}
          value={searchCountry}
        />
      </div>

      {/* Stats Cards */}
      <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-4">
        <div className="rounded-lg bg-blue-100 p-4 text-center shadow">
          <h3 className="text-lg font-semibold text-blue-700">Total Visits</h3>
          <p className="text-3xl font-bold">{filteredVisits.length}</p>
        </div>

        <div className="rounded-lg bg-yellow-100 p-4 text-center shadow">
          <h3 className="text-lg font-semibold text-yellow-700">
            Unique Visitors
          </h3>
          <p className="text-3xl font-bold">{uniqueVisitors}</p>
        </div>

        <div className="rounded-lg bg-green-100 p-4 text-center shadow">
          <h3 className="text-lg font-semibold text-green-700">
            Unique Countries
          </h3>
          <p className="text-3xl font-bold">
            {Object.keys(countryStats).length}
          </p>
        </div>

        <div className="rounded-lg bg-purple-100 p-4 text-center shadow">
          <h3 className="text-lg font-semibold text-purple-700">Top Country</h3>
          <p className="text-2xl">
            {Object.entries(countryStats).sort((a, b) => b[1] - a[1])[0]?.[0] ||
              "N/A"}
          </p>
        </div>
      </div>

      {/* Table */}
      <h3 className="mb-2 text-xl font-semibold text-gray-700">
        Recent Visitors
      </h3>
      <div className="overflow-x-auto">
        <table className="min-w-full border text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="border p-3">IP</th>
              <th className="border p-3">Country</th>
              <th className="border p-3">City</th>
              <th className="border p-3">Time</th>
            </tr>
          </thead>
          <tbody>
            {filteredVisits.slice(0, 20).map((visit, index) => (
              <tr key={index} className="border-b hover:bg-gray-50">
                <td className="border p-3">{visit.ip}</td>
                <td className="border p-3">{visit.country}</td>
                <td className="border p-3">{visit.city}</td>
                <td className="border p-3">
                  {new Date(visit.timestamp).toLocaleString()}
                </td>
              </tr>
            ))}
            {filteredVisits.length === 0 && (
              <tr>
                <td className="p-3 text-center" colSpan={4}>
                  No data available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Analysis;
