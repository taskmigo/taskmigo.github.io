/** The Taskmigo mark and wordmark, as in the application. */
export function Brand() {
  return (
    <span className="inline-flex items-center gap-2 text-base font-semibold tracking-tight">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="size-7 rounded-md bg-fd-primary p-1 text-fd-primary-foreground"
      >
        <path d="M18 6 7 17l-5-5M22 10l-7 7-2-2" />
      </svg>
      Taskmigo
    </span>
  );
}
