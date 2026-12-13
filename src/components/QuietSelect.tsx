import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";

export interface QuietSelectOption<T extends string> {
  value: T;
  label: string;
  meta?: string;
}

interface QuietSelectProps<T extends string> {
  label: string;
  options: QuietSelectOption<T>[];
  onSelect: (value: T) => void;
  icon?: ReactNode;
  align?: "left" | "right";
  disabled?: boolean;
  ariaLabel: string;
}

export function QuietSelect<T extends string>({
  label,
  options,
  onSelect,
  icon,
  align = "right",
  disabled = false,
  ariaLabel,
}: QuietSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const menuWidth = 196;
      const menuHeight = options.length * 34 + 12;
      const spaceBelow = window.innerHeight - rect.bottom;
      const top = spaceBelow >= menuHeight ? rect.bottom + 6 : Math.max(8, rect.top - menuHeight - 6);
      const rawLeft = align === "right" ? rect.right - menuWidth : rect.left;
      const left = Math.max(8, Math.min(window.innerWidth - menuWidth - 8, rawLeft));
      setPos({ top, left });
    };

    updatePosition();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!triggerRef.current?.contains(target) && !menuRef.current?.contains(target)) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, options.length, align]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="qp-btn"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {icon}
        <span>{label}</span>
        <ChevronDown size={13} strokeWidth={1.8} />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="qp-popover"
            style={{ top: pos.top, left: pos.left, width: 196 }}
            role="menu"
          >
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="menuitem"
                className="qp-popover-item"
                onClick={() => {
                  onSelect(opt.value);
                  setOpen(false);
                }}
              >
                <span className="font-medium">{opt.label}</span>
                {opt.meta && (
                  <span className="font-mono-qp text-[11px] text-[#64748b]">{opt.meta}</span>
                )}
              </button>
            ))}
          </div>,
          document.body
        )}
    </>
  );
}
