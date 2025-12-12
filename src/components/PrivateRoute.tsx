import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const PrivateRoute: React.FC<{ role?: string }> = ({ role }) => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (!token || !user) {
        // Not logged in
        return <Navigate to="/login" replace />;
    }

    const parsedUser = JSON.parse(user);

    if (role && parsedUser.role !== role) {
        // Logged in but role does not match
        return <Navigate to="/login" replace />;
    }

    // Authorized
    return <Outlet />;
};

export default PrivateRoute;
