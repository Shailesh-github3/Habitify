import "./css/good.css";
import Box from "./box";
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "./api/client";
import { getLocalToday } from "./utils/date";

function Good() {
  const [habits, setHabits] = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const today = getLocalToday();

  const fetchHabits = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest(`/api/habits?archived=${showArchived}&date=${today}`);
      setHabits(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [showArchived, today]);

  useEffect(() => {
    fetchHabits();
  }, [fetchHabits]);

  const handleToggleToday = async (id, currentlyCompleted) => {
    const method = currentlyCompleted ? "DELETE" : "PUT";
    try {
      await apiRequest(`/api/habits/${id}/completions/${today}?today=${today}`, { method });
      await fetchHabits();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdate = async (id, updates) => {
    try {
      const updated = await apiRequest(`/api/habits/${id}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
      });
      if (updates.isArchived !== undefined && updates.isArchived !== showArchived) {
        setHabits((prev) => prev.filter((h) => h._id !== id));
      } else {
        setHabits((prev) => prev.map((h) => (h._id === id ? { ...h, ...updated } : h)));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this habit and its history?");
    if (!confirmed) return;

    try {
      await apiRequest(`/api/habits/${id}`, { method: "DELETE" });
      setHabits((prev) => prev.filter((habit) => habit._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="good">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>{showArchived ? "Archived Habits" : `Today's Habits (${today})`}</h1>
        <button type="button" onClick={() => setShowArchived((prev) => !prev)}>
          {showArchived ? "View Active" : "View Archived"}
        </button>
      </div>
      <hr />
      {error && <p style={{ color: "#b10000" }}>{error}</p>}
      {loading ? (
        <p>Loading habits...</p>
      ) : habits.length === 0 ? (
        <p>{showArchived ? "No archived habits." : "No active habits yet."}</p>
      ) : (
        <div className="box-container">
          {habits.map((habit) => (
            <Box
              key={habit._id}
              habitItem={habit}
              onToggleToday={() => handleToggleToday(habit._id, habit.completedOnDate)}
              onUpdate={handleUpdate}
              onDelete={() => handleDelete(habit._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Good;
