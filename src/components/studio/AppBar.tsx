import type { ReactNode } from "react";

// Bottom app bar for phones: the few actions people use most (sections,
// language, enquiry, back) sit in the thumb zone instead of the top corner.
// It only shows at 768px and below (see the `.ab` rules in studio.css); wider
// screens keep the header navigation. Plain links, no client state, so it is
// part of the static export. Layout uses logical properties, so it mirrors
// under dir="rtl" without extra code.
export interface AppBarItem {
  key: string;
  label: string;
  // Accessible name when the visible label is shorter than the action.
  ariaLabel?: string;
  href?: string;
  icon?: ReactNode;
  current?: boolean;
  primary?: boolean;
  // A ready-made control (for example the language picker) in place of a link.
  node?: ReactNode;
}

export function AppBar({ items, label }: { items: AppBarItem[]; label: string }) {
  return (
    <nav className="ab" aria-label={label}>
      <ul>
        {items.map((it) => (
          <li key={it.key} className={it.primary ? "ab-primary" : undefined}>
            {it.node ?? (
              <a href={it.href} aria-label={it.ariaLabel} aria-current={it.current ? "page" : undefined}>
                {it.icon}
                <span>{it.label}</span>
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
