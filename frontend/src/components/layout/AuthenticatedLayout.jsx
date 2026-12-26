import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import SidebarNav from "./SidebarNav";
import TopBar from "./TopBar";
import useShopResource from "../shop/useShopResource";
import { getShopSummary } from "../../services/shopService";

export default function AuthenticatedLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [dashboardWallet, setDashboardWallet] = useState(null);
  const [shopWallet, setShopWallet] = useState(null);
  const isAdmin = user?.role === "ADMIN";
  const shopSummary = useShopResource(isAdmin ? getShopSummary : null);
  const refreshSummary = shopSummary.refresh;
  const onShopBalance = useCallback(coins => {
    setShopWallet({ userId: user?.id, coins });
  }, [user?.id]);
  const shopCoins = shopWallet?.userId === user?.id ? shopWallet?.coins ?? null : null;

  useEffect(() => {
    if (!isAdmin) return undefined;
    window.addEventListener("focus", refreshSummary);
    return () => window.removeEventListener("focus", refreshSummary);
  }, [isAdmin, refreshSummary]);
  const onDashboardBalance = useCallback((coins) => {
    setDashboardWallet({ userId: user?.id, coins });
  }, [user?.id]);
  const dashboardCoins = dashboardWallet?.userId === user?.id ? dashboardWallet?.coins : null;
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);

  useEffect(() => {
    closeMenu();
  }, [location.pathname, closeMenu]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1280px)");
    const closeOnDesktop = () => {
      if (desktop.matches) closeMenu();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [closeMenu]);

  const handleLogout = async () => {
    closeMenu();
    await logout();
    navigate("/login");
  };

  return (
    <div className="academy-shell relative min-h-screen">
      <div className="arena-bg" aria-hidden />
      <div className="arena-glow" aria-hidden />
      <div className="arena-noise" aria-hidden />
      <div className="relative z-10 min-h-screen xl:grid xl:grid-cols-[256px_minmax(0,1fr)]">
        <SidebarNav isOpen={isMenuOpen} onClose={closeMenu} onLogout={handleLogout} pendingShop={shopSummary.data?.pendingCount} />
        <div className="min-w-0">
          <TopBar onMenuToggle={() => setIsMenuOpen(true)} isMenuOpen={isMenuOpen} dashboardCoins={dashboardCoins} shopCoins={shopCoins} />
          <main className="academy-content mx-auto w-full min-w-0 max-w-[1440px] px-4 pb-10 pt-5 sm:px-6 xl:px-8 xl:pt-7">
            <Outlet context={{ onDashboardBalance, onShopBalance, shopSummary }} />
          </main>
        </div>
      </div>
    </div>
  );
}
