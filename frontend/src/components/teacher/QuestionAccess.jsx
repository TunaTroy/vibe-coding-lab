import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export const canAccessQuestions = role => role === "TEACHER" || role === "ADMIN";

export default function QuestionAccess({ only }) {
  const { user } = useAuth();
  const permitted = only ? user?.role === only : canAccessQuestions(user?.role);
  return permitted ? <Outlet /> : <Navigate replace to={canAccessQuestions(user?.role) ? "/teacher/questions" : "/home"} />;
}
