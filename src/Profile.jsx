import { useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login");
    }
  };

  return (
    <div className="profile-page">
      <h1 style={{ fontSize: "24px", fontWeight: 600, margin: "0 0 8px 0" }}>Profile</h1>
      <p style={{ color: "#6b7280", margin: "0 0 24px 0", fontSize: "14px" }}>
        Your signed-in Habitify account details.
      </p>

      <div
        style={{
          border: "1px solid #e5e7eb",
          borderRadius: "8px",
          padding: "20px",
          maxWidth: "460px",
          backgroundColor: "#ffffff",
        }}
      >
        <p style={{ margin: "0 0 12px 0", fontSize: "14px" }}>
          <strong style={{ color: "#374151" }}>Username:</strong> {user?.username}
        </p>
        <p style={{ margin: "0 0 20px 0", fontSize: "14px", color: "#6b7280" }}>
          <strong style={{ color: "#374151" }}>User ID:</strong> {user?.userId}
        </p>
        <button
          type="button"
          onClick={handleLogout}
          style={{
            padding: "8px 16px",
            fontSize: "14px",
            fontWeight: 500,
            backgroundColor: "#ffffff",
            color: "#111827",
            border: "1px solid #d1d5db",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Sign out
        </button>
      </div>
    </div>
  );
}

export default Profile;
