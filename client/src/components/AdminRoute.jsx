import { Navigate } from "react-router-dom";

const ADMIN_EMAILS = ["mdshahidalam1707@gmail.com"];

export default function AdminRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!ADMIN_EMAILS.includes(user.email)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
