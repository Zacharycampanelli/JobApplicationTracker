import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router";

import LoadingState from "./components/shared/LoadingState";
import ThemeSync from "./components/ThemeSync";
import AppWrapper from "./components/layout/AppWrapper";
import AuthWrapper from "./components/layout/AuthWrapper";
import { AuthProvider } from "./context/AuthProvider";
import GuestRoute from "./routes/GuestRoute";
import ProtectedRoute from "./routes/ProtectedRoute";

const AddApplication = lazy(() => import("./pages/AddApplication"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Applications = lazy(() => import("./pages/Applications"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const EditApplication = lazy(() => import("./pages/EditApplication"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Profile = lazy(() => import("./pages/Profile"));
const PublicProfile = lazy(() => import("./pages/PublicProfile"));

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeSync />
        <Suspense fallback={<LoadingState message="Loading page..." />}>
          <Routes>
            {/* Main app routes with navbar */}
            <Route element={<AppWrapper />}>
              {/* Public routes */}
              <Route path="/profiles/:id" element={<PublicProfile />} />

              {/* Protected routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/applications">
                  <Route index element={<Applications />} />
                  <Route path="add" element={<AddApplication />} />
                  <Route path="edit/:id" element={<EditApplication />} />
                </Route>
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/profile" element={<Profile />} />
              </Route>
            </Route>
            {/* Auth routes without navbar */}
            <Route element={<AuthWrapper />}>
              <Route element={<GuestRoute />}>
                <Route path="/login" element={<AuthPage mode="login" />} />
                <Route path="/register" element={<AuthPage mode="signup" />} />
              </Route>
              <Route
                path="/forgot-password"
                element={<AuthPage mode="forgot-password" />}
              />
              <Route
                path="/reset-password"
                element={<AuthPage mode="reset-password" />}
              />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
