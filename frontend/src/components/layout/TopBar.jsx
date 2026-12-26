import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { displayName } from "./PageShell";
import BrandLogo from "../ui/BrandLogo";
import AcademyIcon from "../ui/AcademyIcon";
import { fetchLeaderboard } from "../../services/leaderboardService";

function pageLabel(path) {
  if (path === "/home") return "Sảnh học tập";
  if (path === "/leaderboard") return "Bảng xếp hạng";
  if (path.startsWith("/tenses") || path.startsWith("/play") || path === "/levels") return "Học tập";
  if (path === "/shop" || path.startsWith("/admin/shop/")) return "Cửa hàng";
  if (path === "/war-mode") return "Chế độ Chiến";
  if (path === "/profile") return "Hồ sơ";
  return "Học viện";
}

export default function TopBar({ onMenuToggle, isMenuOpen, dashboardCoins, shopCoins }) {
  const { user } = useAuth();
  const location = useLocation();
  const onDashboard = location.pathname === "/home";
  const onShop = location.pathname === "/shop" && user?.role === "STUDENT";
  const [wallet, setWallet] = useState({ owner: null, value: null, loading: true });
  useEffect(() => {
    let active = true;
    setWallet({ owner: user?.id, value: null, loading: true });
    if (user && !onDashboard && !onShop) fetchLeaderboard()
      .then(({ players }) => {
        const coins = players.find((player) => player.isCurrentUser)?.coins;
        if (active) setWallet({ owner: user.id, value: Number.isFinite(coins) ? coins : null, loading: false });
      })
      .catch(() => { if (active) setWallet({ owner: user.id, value: null, loading: false }); });
    return () => { active = false; };
  }, [user?.id, user?.coinBalance, location.pathname, onDashboard, onShop]);
  if (!user) return null;
  const balance = onDashboard ? dashboardCoins : onShop ? shopCoins : wallet.owner === user.id ? wallet.value : null;
  const walletLoading = !onDashboard && !onShop && wallet.loading;
  return (
    <header className="academy-topbar">
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" onClick={onMenuToggle} className="academy-menu-button xl:hidden" aria-label="Mở menu" aria-haspopup="dialog" aria-expanded={isMenuOpen}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        <BrandLogo className="hidden h-9 w-9 sm:block xl:hidden" />
        <p className="topbar-page-label">{pageLabel(location.pathname)}</p>
      </div>
      <div className="topbar-account">
        <div className="topbar-wallet" aria-busy={walletLoading} title={walletLoading ? "Đang tải Coin" : balance == null ? "Chưa tải được số dư Coin" : "Coin chinh phục"}>
          <AcademyIcon name="coin" />
          <span><span className="topbar-wallet__label">{(onDashboard || onShop) ? "Đô la Đạt" : "Coin"}</span><strong>{balance == null ? "—" : balance.toLocaleString("vi-VN")}</strong></span>
        </div>
        <div className="topbar-user" title={displayName(user)}>
          <span className="topbar-avatar">{displayName(user).charAt(0).toUpperCase()}</span>
          <span className="hidden max-w-32 truncate text-sm font-semibold md:block">{displayName(user)}</span>
        </div>
      </div>
    </header>
  );
}
