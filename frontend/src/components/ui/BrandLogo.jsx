/** Shared vector brand mark; rounding the cyan tile leaves the rays intact. */
export default function BrandLogo({ className = "h-12 w-12" }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}sun-logo.svg`}
      width="128"
      height="128"
      alt=""
      aria-hidden="true"
      draggable="false"
      className={`shrink-0 rounded-xl object-contain ${className}`}
    />
  );
}
