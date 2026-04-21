import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const PublicRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return null; 

    if (user) {
        const redirectPath = user.role === "Admin" ? "/admin" : "/";
        return <Navigate to={redirectPath} replace />;
    }

    return children;
};