import type { SVGProps } from "react";

export function OwlIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      aria-hidden="true"
      {...props}
    >
      <text x="12" y="18.5" textAnchor="middle" fontSize="19">
        🦉
      </text>
    </svg>
  );
}
