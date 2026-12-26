import { Navigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { canUseShop } from "./shopModel";

export default function ShopAccess({ role, children }) {
  const { user } = useAuth();
  return canUseShop(user?.role, role) ? children : <Navigate to="/home" replace />;
}
