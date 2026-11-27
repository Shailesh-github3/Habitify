import "./css/addForm.css";
import { useState } from "react";
import { apiRequest } from "./api/client";

function todayLocalDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function AddForm() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "General",
    priority: "low",
    startDate: todayLocalDate(),
  });
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });
    setSubmitting(true);

    try {
      await apiRequest("/api/habits", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      setFeedback({ type: "success", message: "Habit added successfully." });
      setFormData({
        title: "",
        description: "",
        category: "General",
        priority: "low",
        startDate: todayLocalDate(),
      });
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form">
      <form onSubmit={handleSubmit}>
        <h1>Add Daily Habit</h1>

        {feedback.message && (
          <p style={{ color: feedback.type === "error" ? "#b10000" : "#08982a", marginBottom: "12px" }}>
            {feedback.message}
          </p>
        )}

        <label htmlFor="title">Habit:</label>
        <input
          type="text"
          name="title"
          id="title"
          value={formData.title}
          onChange={handleChange}
          required
        />

        <label htmlFor="description">Description:</label>
        <textarea
          name="description"
          id="description"
          value={formData.description}
          onChange={handleChange}
        />

        <label htmlFor="category">Category:</label>
        <input
          type="text"
          name="category"
          id="category"
          value={formData.category}
          onChange={handleChange}
        />

        <label htmlFor="priority">Priority:</label>
        <select
          name="priority"
          id="priority"
          value={formData.priority}
          onChange={handleChange}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <label htmlFor="startDate">Start Date:</label>
        <input
          type="date"
          name="startDate"
          id="startDate"
          value={formData.startDate}
          onChange={handleChange}
        />

        <input type="submit" value={submitting ? "Adding..." : "+ Add Habit"} disabled={submitting} />
      </form>
    </div>
  );
}

export default AddForm;
