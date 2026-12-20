import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const { user, token } = useAuth();
  return user && token ? children : <Navigate to="/login" replace />;
}

export default ProtectedRoute;
