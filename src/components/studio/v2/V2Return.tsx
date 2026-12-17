"use client";

import { useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { STUDIO_TEMPLATES } from "@/lib/studio/core";
import { localeDir, type LocaleCode } from "@/lib/studio/i18n";
import { isFromV2, V2_RETURN_KEY, v2ReturnHref } from "@/lib/studio/v2";

// Pages the v2 preview links to (enquiry, full demo, privacy, credits) must not
// strand the visitor on the classic long page. A `?from=v2` link is remembered
// for the browser session, and from then on these pages offer a way back to the
// v2 preview, on the template the visitor was looking at.

const SLUGS = STUDIO_TEMPLATES.map((t) => t.slug);
const noop = () => () => {};

function readFromV2(): boolean {
  try {
    const fromUrl = isFromV2(window.location.search);
    if (fromUrl) {
      window.sessionStorage.setItem(V2_RETURN_KEY, "1");
      return true;
    }
    return isFromV2(window.location.search, window.sessionStorage.getItem(V2_RETURN_KEY));
  } catch {
    try {
      return isFromV2(window.location.search);
    } catch {
      return false;
    }
  }
}

function readTemplate(): string {
  try {
    return new URLSearchParams(window.location.search).get("template") ?? "";
  } catch {
    return "";
  }
}

/** A slim strip at the top of the enquiry, privacy and credits pages: back to the v2 preview. */
export function V2ReturnBar({ locale, label, slug }: { locale: LocaleCode; label: string; slug?: string }) {
  const fromV2 = useSyncExternalStore(noop, readFromV2, () => false);
  const template = useSyncExternalStore(noop, readTemplate, () => "");
  if (!fromV2) return null;
  return (
    <div className="v2-return" dir={localeDir(locale)} lang={locale}>
      <a href={v2ReturnHref(locale, slug ?? template, SLUGS)}>
        <ArrowLeft size={16} aria-hidden="true" className="v2-return-ic" />
        <span>{label}</span>
      </a>
    </div>
  );
}

/**
 * The "exit" link of a demo page. It goes to the classic Studio page unless the
 * visitor came from the v2 preview, in which case it goes back there.
 */
export function StudioBackLink({
  locale,
  slug,
  href,
  forceV2 = false,
  v2Children,
  v2AriaLabel,
  ariaLabel,
  className,
  style,
  children,
}: {
  locale: LocaleCode;
  slug: string;
  href: string;
  // True on the v2 sample pages: the exit always returns to the v2 deck.
  forceV2?: boolean;
  ariaLabel?: string;
  v2AriaLabel?: string;
  v2Children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const remembered = useSyncExternalStore(noop, readFromV2, () => false);
  if (!forceV2 && !remembered) {
    return (
      <a href={href} aria-label={ariaLabel} className={className} style={style}>
        {children}
      </a>
    );
  }
  return (
    <a href={v2ReturnHref(locale, slug, SLUGS)} aria-label={v2AriaLabel ?? ariaLabel} className={className} style={style} data-v2-return="">
      {v2Children ?? children}
    </a>
  );
}
