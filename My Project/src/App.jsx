import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";

import ThePostifyHome from "./pages/ThePostifyHome";
import ThePostifyDashboard from "./pages/ThePostifyDashboard";
import ThePostifySignIn from "./pages/ThePostifySignIn";
import ThePostifySignUp from "./pages/ThePostifySignUp";
import ThePostifyForgotPassword from "./pages/ThePostifyForgotPassword";
import ThePostifyCreatePost from "./pages/ThePostifyCreatePost";
import ThePostifyContentLibrary from "./pages/ThePostifyContentLibrary";
import ThePostifySettings from "./pages/ThePostifySettings";
import ThePostifyAnalytics from "./pages/ThePostifyAnalytics";
import ThePostifyPlatforms from "./pages/ThePostifyPlatforms";
import ThePostifySchedule from "./pages/ThePostifySchedule";
import ThePostifyNotifications from "./pages/ThePostifyNotifications";
import ThePostifyDashboardLayout from "./components/ThePostifyDashboardLayout";
import ThePostifyNotFound from "./pages/ThePostifyNotFound";
import ThePostifyProtectedRoute from "./components/ThePostifyProtectedRoute";
import ThePostifyResetPassword from "./pages/ThePostifyResetPassword";
const App = () => {
  useEffect(() => {
    const savedPreferences = JSON.parse(
      localStorage.getItem("thePostifyPreferences") || "null"
    );

    const theme = savedPreferences?.theme || "dark";

    document.documentElement.classList.toggle(
      "light",
      theme === "light"
    );
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC PAGES */}

        <Route
          path="/"
          element={<ThePostifyHome />}
        />

        <Route
          path="/sign-in"
          element={<ThePostifySignIn />}
        />

        <Route
          path="/sign-up"
          element={<ThePostifySignUp />}
        />

        <Route
          path="/forgot-password"
          element={<ThePostifyForgotPassword />}
        />

        {/* PROTECTED PAGES */}

        <Route element={<ThePostifyProtectedRoute />}>
          <Route
            path="/dashboard"
            element={<ThePostifyDashboard />}
          />

          <Route element={<ThePostifyDashboardLayout />}>
            <Route
              path="create-post"
              element={<ThePostifyCreatePost />}
            />

            <Route
              path="content-library"
              element={<ThePostifyContentLibrary />}
            />

            <Route
              path="schedule"
              element={<ThePostifySchedule />}
            />

            <Route
              path="platforms"
              element={<ThePostifyPlatforms />}
            />

            <Route
              path="analytics"
              element={<ThePostifyAnalytics />}
            />

            <Route
              path="notifications"
              element={<ThePostifyNotifications />}
            />

            <Route
              path="settings"
              element={<ThePostifySettings />}
            />
          </Route>
        </Route>

        {/* 404 */}

        <Route
          path="*"
          element={<ThePostifyNotFound />}
        />

        <Route
  path="/reset-password"
  element={<ThePostifyResetPassword />}
/>
      </Routes>
    </BrowserRouter>
  );
};

export default App;