import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./PrivateRoute";
import Menu from "./menubar";
import AddForm from "./addForm";
import Dashboard from "./dashboard";
import Good from "./Good";
import Login from "./Login";
import Profile from "./Profile";
import "./App.css";

function AppWrapper() {
  const location = useLocation();
  const hideMenu = location.pathname === "/login";

  return (
    <div className="App">
      {!hideMenu && <Menu />}
      <main className={hideMenu ? "" : "main-content"} style={hideMenu ? { width: "100%" } : undefined}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<PrivateRoute><Good /></PrivateRoute>} />
          <Route path="/addForm" element={<PrivateRoute><AddForm /></PrivateRoute>} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppWrapper />
      </AuthProvider>
    </Router>
  );
}

export default App;
