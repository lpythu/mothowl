import { Children, type ReactNode } from "react";

/** Wraps bare text children in an ellipsizing span so a flex row can shrink them. */
function truncateText(children: ReactNode) {
  return Children.map(children, (child) =>
    typeof child === "string" || typeof child === "number" ? (
      <span className="min-w-0 truncate">{child}</span>
    ) : (
      child
    ),
  );
}

/** Gives a row its full text as a native tooltip while any part of it is ellipsized. */
function titleWhenTruncated(row: HTMLElement) {
  const cut = Array.from(row.querySelectorAll<HTMLElement>("*")).some(
    (el) => el.scrollWidth > el.clientWidth && getComputedStyle(el).textOverflow === "ellipsis",
  );
  const text = row.textContent?.trim();
  if (cut && text) row.title = text;
  else row.removeAttribute("title");
}

export { titleWhenTruncated, truncateText };
