import type { PrudentLogoProps } from "@/types";

export function PrudentLogo({ size = "md" }: PrudentLogoProps) {
  const dimensions = size === "sm" ? "h-8 w-8" : "h-9 w-9";

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dimensions} shrink-0`}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="8" fill="#012030" />
      <path
        d="M10 26V10H19.5C23.09 10 26 12.686 26 16C26 19.314 23.09 22 19.5 22H14.5V26H10Z"
        fill="#FFFFFF"
      />
      <rect
        x="14.5"
        y="13.75"
        width="4.75"
        height="4.5"
        rx="2.25"
        fill="#13678A"
      />
      <path
        d="M20.5 26L23.25 23.25L25 25L28 21.5"
        stroke="#81EFD2"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
