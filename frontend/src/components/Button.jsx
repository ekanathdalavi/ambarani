import { Link } from "react-router-dom";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium tracking-wide transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2";

const variants = {
  primary: "bg-maroon text-cream hover:bg-maroon-light",
  gold: "bg-gold text-maroon-dark hover:bg-gold-dark hover:text-white",
  outline: "border border-maroon text-maroon hover:bg-maroon hover:text-cream",
  danger: "bg-red-700 text-white hover:bg-red-800",
};

export default function Button({
  children,
  variant = "primary",
  to,
  className = "",
  type = "button",
  ...props
}) {
  const classes = `${base} ${variants[variant]} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}