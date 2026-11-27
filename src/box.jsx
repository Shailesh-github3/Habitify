import "./css/box.css";
import { useState } from "react";

function Box({ habitItem, onToggleToday, onUpdate, onDelete }) {
  const {
    _id,
    title,
    description,
    category,
    priority,
    startDate,
    isArchived,
    completedOnDate,
    currentStreak = 0,
    bestStreak = 0,
  } = habitItem;

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({
    title: title || "",
    description: description || "",
    category: category || "General",
    priority: priority || "low",
  });

  const getPriorityClass = () => {
    switch ((priority || "").toLowerCase()) {
      case "high":
        return "priority high";
      case "medium":
        return "priority medium";
      case "low":
        return "priority low";
      default:
        return "priority";
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await onUpdate(_id, draft);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <form className="box" onSubmit={handleSave}>
        <input
          type="text"
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          required
        />
        <textarea
          value={draft.description}
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
        />
        <input
          type="text"
          value={draft.category}
          onChange={(e) => setDraft({ ...draft, category: e.target.value })}
        />
        <select
          value={draft.priority}
          onChange={(e) => setDraft({ ...draft, priority: e.target.value })}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <div className="box-actions">
          <button type="submit">Save</button>
          <button type="button" onClick={() => setIsEditing(false)}>Cancel</button>
        </div>
      </form>
    );
  }

  return (
    <div className="box">
      <div className="box-content">
        <h2>{title}</h2>
        {description && <p><strong>Description: </strong>{description}</p>}
        <p><strong>Category: </strong>{category || "General"}</p>
        <p><strong>Start Date: </strong>{startDate || "Today"}</p>
        <p><strong>Priority: </strong><span className={getPriorityClass()}>{priority}</span></p>
        <p><strong>Streak: </strong>{currentStreak}d current · {bestStreak}d best</p>
      </div>

      <div className="box-actions">
        {!isArchived && (
          <button
            type="button"
            onClick={onToggleToday}
            style={{
              backgroundColor: completedOnDate ? "#08982a" : "#111827",
              color: "#fff",
              border: "none",
              padding: "8px 14px",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            {completedOnDate ? "Completed Today ✓" : "Mark Done Today"}
          </button>
        )}
        <button type="button" onClick={() => setIsEditing(true)}>Edit</button>
        <button type="button" onClick={() => onUpdate(_id, { isArchived: !isArchived })}>
          {isArchived ? "Restore" : "Archive"}
        </button>
        <div className="delete">
          <button type="button" className="delete-btn" onClick={onDelete}>Delete</button>
        </div>
      </div>
    </div>
  );
}

export default Box;
