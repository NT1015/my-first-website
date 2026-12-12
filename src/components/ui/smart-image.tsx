"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/** next/image with a neutral technical placeholder if the source fails to load. */
export function SmartImage({ alt, className = "", ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);
  if (failed || !props.src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`grid-lines flex items-center justify-center bg-navy-800 ${props.fill ? "absolute inset-0" : ""} ${className}`}
      >
        <svg viewBox="0 0 48 32" className="w-16 text-white/25" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <circle cx="18" cy="16" r="10" />
          <circle cx="30" cy="16" r="10" />
        </svg>
      </div>
    );
  }
  return <Image alt={alt} className={className} onError={() => setFailed(true)} {...props} />;
}
