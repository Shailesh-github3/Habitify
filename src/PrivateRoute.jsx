import { Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={{ padding: "2rem" }}>Checking session...</div>;
  }

  return user ? children : <Navigate to="/login" replace />;
}

export default PrivateRoute;
