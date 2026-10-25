/* Brand helpers shared with the authenticated navigation and public auth pages. */

export function displayName(user) {
  return user.email.split("@")[0] || "Học Viên";
}

export default function PageShell({ children }) {
  return <div className="mx-auto w-full max-w-6xl min-w-0">{children}</div>;
}
