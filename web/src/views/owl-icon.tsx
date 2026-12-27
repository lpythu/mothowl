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
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 18.5c-3.6 0-6-2.6-6-6.1V3l3.4 2.6a7.4 7.4 0 0 1 5.2 0L18 3v9.4c0 3.5-2.4 6.1-6 6.1Z" />
      <circle cx="9.5" cy="9" r="1" />
      <circle cx="14.5" cy="9" r="1" />
      <path d="m11.4 11.4.6.8.6-.8M14.8 13.2c-.7 1.9-2.1 3-4.1 3.4M9.5 18.2V21m5-2.8V21M5 21h14" />
    </svg>
  );
}
