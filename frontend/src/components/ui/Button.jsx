const VARIANTS = {
  primary: "academy-button--primary font-bold",
  secondary: "academy-button--secondary font-semibold",
  danger: "academy-button--danger font-bold",
  ghost: "academy-button--ghost font-semibold",
};

const SIZES = {
  sm: "px-4 py-2 text-sm",
  md: "px-5 py-3 text-base",
  lg: "px-6 py-3 text-base",
};

export default function Button({ variant = "primary", size = "md", className = "", children, ...rest }) {
  return (
    <button
      className={`academy-button inline-flex items-center justify-center gap-2 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
