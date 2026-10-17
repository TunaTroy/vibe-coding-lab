/* ============================================================
   Card — refactor từ components/reusable/Card.jsx
   Bề mặt đọc sáng ấm dùng chung cho toàn học viện.
   ============================================================ */

export default function Card({ children, shine = false, className = "", ...rest }) {
  return (
    <div
      className={`academy-card ${shine ? "card-shine" : ""} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
