"use client";
import React, { useState } from "react";
import Link from "next/link";

type ButtonVariant =
  | "default"
  | "primary"
  | "secondary"
  | "success"
  | "danger"
  | "warning"
  | "ghost";
type ButtonSize = "xs" | "sm" | "md" | "lg" | "full";

interface ButtonProps {
  children?: React.ReactNode;
  icon?: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  onClick?: (e: React.MouseEvent) => void;
  disabled?: boolean;
  className?: string;
  title?: string;
  position?: "left" | "right" | "center" | "normal";
  type?: "button" | "submit" | "reset";
  visible?: boolean;
  link?: string;
  target?: "_blank" | "_self" | "_parent" | "_top";
  rel?: string;
  download?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  children,
  icon,
  variant = "default",
  size = "md",
  onClick,
  disabled = false,
  className = "",
  title = "",
  type = "button",
  visible = true,
  link,
  target = "_self",
  rel,
  download = false,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const getVariantClasses = (variant: ButtonVariant) => {
    const variants = {
      default:
        "bg-slate-100 hover:bg-slate-200 text-slate-800 hover:text-slate-900  border border-slate-200 ",
      primary:
        "bg-indigo-200 hover:bg-indigo-300 text-indigo-800 hover:text-indigo-900  border border-slate-200 ",
      secondary:
        "bg-neutral-100 hover:bg-neutral-200 text-neutral-700 hover:text-neutral-800  border border-slate-200 ",
      success:
        "bg-green-100 hover:bg-green-200 text-green-800 hover:text-green-900  border border-slate-200 ",
      danger:
        "bg-red-100 hover:bg-red-200 text-red-800 hover:text-red-900  border border-slate-200 ",
      warning:
        "bg-yellow-100 hover:bg-yellow-200 text-yellow-800 hover:text-yellow-900  border border-slate-200 ",

      ghost:
        "bg-transparent hover:bg-gray-50 text-slate-700 hover:text-slate-800  border border-slate-200",
    };
    return variants[variant];
  };

  const getSizeClasses = (size: ButtonSize) => {
    const sizes = {
      xs: "px-2 py-1 text-xs gap-1",
      sm: "px-3 py-1.5 text-sm gap-1.5",
      md: "px-4 py-2.5 text-sm gap-2",
      lg: "px-6 py-3 text-base gap-2.5",
      full: "w-full px-4 py-2.5 text-sm gap-2",
    };
    return sizes[size];
  };

  const baseClasses = `
    inline-flex items-center justify-center
    font-medium  rounded-md
    transition-all duration-100 
    disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none
    ${getVariantClasses(variant)}
    ${!children ? "p-2" : getSizeClasses(size)}
    relative group whitespace-nowrap inline-block  tracking-normal cursor-pointer
    ${className}
    ${visible ? "block" : "hidden"}   
  `;

  const content = (
    <>
      {icon && (
        <span
          className={`transition-all duration-300 relative  flex items-center justify-center ${
            isHovered ? "rotate-12 scale-110" : ""
          }`}
        >
          {icon}
        </span>
      )}
      {children && (
        <span className={`relative  ${children ? "block" : "hidden"} `}>
          {children}
        </span>
      )}
    </>
  );

  // If link is provided, render as link/anchor tag
  if (link) {
    // Use regular anchor for external links or downloads
    if (download || target === "_blank" || link.startsWith("http")) {
      return (
        <a
          href={link}
          target={target}
          rel={rel || (target === "_blank" ? "noopener noreferrer" : undefined)}
          onClick={onClick}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className={baseClasses}
          title={title ? title : children ? children.toString() : "Non défini"}
          download={download}
        >
          {content}
        </a>
      );
    }

    // Use Next.js Link for internal navigation
    return (
      <Link
        href={link}
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={baseClasses}
        title={title ? title : children ? children.toString() : "Non défini"}
      >
        {content}
      </Link>
    );
  }

  // Otherwise render as button
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={baseClasses}
      title={title ? title : children ? children.toString() : "Non défini"}
    >
      {content}
    </button>
  );
};

export default Button;
