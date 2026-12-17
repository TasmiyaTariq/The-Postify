
import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const ThePostifyProtectedRoute = () => {
  const isAuthenticated =
    localStorage.getItem("thePostifyAuthenticated") === "true";

  if (!isAuthenticated) {
    return <Navigate to="/sign-in" replace />;
  }

  return <Outlet />;
};

export default ThePostifyProtectedRoute;
