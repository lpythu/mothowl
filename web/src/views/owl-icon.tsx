import type { SVGProps } from "react";

export function OwlIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M7.5 4.2 9.4 6a6.4 6.4 0 0 1 5.2 0l1.9-1.8" />
      <path d="M6.4 9.5a5.6 5.6 0 0 1 11.2 0c0 1.4-.4 2.5-1.1 3.3.8 1.2 1.1 2.7.7 4.2-.6 2-2.4 3.2-5.2 3.2s-4.6-1.2-5.2-3.2c-.4-1.5-.1-3 .7-4.2-.7-.8-1.1-1.9-1.1-3.3Z" />
      <circle cx="9.6" cy="9.7" r="1.7" />
      <circle cx="14.4" cy="9.7" r="1.7" />
      <circle cx="9.6" cy="9.7" r="0.45" fill="currentColor" stroke="none" />
      <circle cx="14.4" cy="9.7" r="0.45" fill="currentColor" stroke="none" />
      <path d="M11.2 11.7 12 13l.8-1.3" />
      <path d="M8.5 14.2c.8 1.1 2 1.7 3.5 1.7s2.7-.6 3.5-1.7" />
      <path d="M9.6 20.1v1.4M14.4 20.1v1.4M5 21.5h14" />
    </svg>
  );
}