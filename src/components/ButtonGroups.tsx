import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import Button from "./Button";
import { Ellipsis } from "lucide-react";

interface ActionItem {
  label: string;
  onClick?: () => void;
  icon?: React.ReactNode;
  disabled?: boolean;
  variant?: "default" | "success" | "danger" | "warning";
}

interface ActionGroupButtonProps {
  actions?: ActionItem[];
  size?: "xs" | "sm" | "md" | "lg";
  disabled?: boolean;
  className?: string;
}

export default function ActionGroupButton({
  actions,
  size = "sm",
  disabled = false,
  className = "",
}: ActionGroupButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState<"bottom" | "top">(
    "bottom"
  );
  const [portalStyle, setPortalStyle] = useState<React.CSSProperties>({});
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);

  // Calculate optimal dropdown position and portal styling
  const calculatePosition = () => {
    if (!buttonRef.current) return;

    const buttonRect = buttonRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    // Calculate estimated dropdown height based on number of actions
    const actionCount = actions?.length || 0;
    const baseHeight = 8; // padding
    const actionHeight = 36; // estimated height per action
    const estimatedDropdownHeight = baseHeight + actionCount * actionHeight;
    const dropdownWidth = 160; // min-width

    const spaceBelow = viewportHeight - buttonRect.bottom - 8; // 8px buffer
    const spaceAbove = buttonRect.top - 8; // 8px buffer

    // Determine vertical position
    const shouldPositionTop =
      spaceBelow < estimatedDropdownHeight && spaceAbove > spaceBelow;
    setDropdownPosition(shouldPositionTop ? "top" : "bottom");

    // Calculate portal position (fixed positioning relative to viewport)
    let left = buttonRect.right - dropdownWidth; // Right-align by default
    let top = shouldPositionTop
      ? buttonRect.top - estimatedDropdownHeight - 4
      : buttonRect.bottom + 4;

    // Adjust horizontal position if dropdown would overflow
    if (left < 8) {
      left = buttonRect.left; // Left-align if not enough space on right
    }
    if (left + dropdownWidth > viewportWidth - 8) {
      left = viewportWidth - dropdownWidth - 8; // Keep within viewport
    }

    // Adjust vertical position if dropdown would overflow
    if (top < 8) {
      top = 8;
    }
    if (top + estimatedDropdownHeight > viewportHeight - 8) {
      top = viewportHeight - estimatedDropdownHeight - 8;
    }

    setPortalStyle({
      position: "fixed",
      left: `${left}px`,
      top: `${top}px`,
      zIndex: 9999,
      minWidth: `${dropdownWidth}px`,
      maxWidth: "240px",
      maxHeight: `${Math.min(300, viewportHeight - 16)}px`,
    });
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        buttonRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Recalculate position on scroll or resize
  useEffect(() => {
    const handleScrollOrResize = () => {
      if (isOpen) {
        calculatePosition();
      }
    };

    if (isOpen) {
      window.addEventListener("scroll", handleScrollOrResize, true);
      window.addEventListener("resize", handleScrollOrResize);

      return () => {
        window.removeEventListener("scroll", handleScrollOrResize, true);
        window.removeEventListener("resize", handleScrollOrResize);
      };
    }
  }, [isOpen, actions]);

  // Close dropdown on escape key
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscapeKey);
      return () => {
        document.removeEventListener("keydown", handleEscapeKey);
      };
    }
  }, [isOpen]);

  const handleButtonClick = () => {
    if (!disabled) {
      calculatePosition();
      setIsOpen(!isOpen);
    }
  };

  const handleActionClick = (action: ActionItem) => {
    if (!action.disabled) {
      action.onClick?.();
      setIsOpen(false);
    }
  };

  // Create dropdown content
  const dropdownContent = isOpen && (
    <div
      ref={dropdownRef}
      className={`
        bg-white border border-gray-200 
        rounded-md shadow-lg gap-1 flex flex-col overflow-y-auto p-1
        transition-all duration-150 ease-out
        ${
          dropdownPosition === "top"
            ? "animate-in slide-in-from-bottom-1 fade-in-0"
            : "animate-in slide-in-from-top-1 fade-in-0"
        }
      `}
      style={portalStyle}
    >
      {actions && actions?.length > 0 ? (
        actions?.map((action, index) => (
          <Button
            key={index}
            size="xs"
            variant={action.variant || "secondary"}
            onClick={() => handleActionClick(action)}
            disabled={action.disabled}
            icon={action.icon}
            className="w-full text-left px-3 py-2 text-sm flex items-center gap-2"
          >
            {action.label}
          </Button>
        ))
      ) : (
        <div className="text-sm text-gray-500 px-3 py-2">
          Aucune action disponible
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className={`relative ${className}`}>
        <div ref={buttonRef}>
          <Button
            size={size}
            variant="secondary"
            icon={<Ellipsis size={16} />}
            onClick={handleButtonClick}
            disabled={disabled}
          />
        </div>
      </div>

      {/* Render dropdown in portal to avoid overflow clipping */}
      {dropdownContent && createPortal(dropdownContent, document.body)}
    </>
  );
}
