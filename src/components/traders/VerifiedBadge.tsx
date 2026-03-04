interface VerifiedBadgeProps {
  status: string;
  size?: "sm" | "md";
}

export function VerifiedBadge({ status, size = "md" }: VerifiedBadgeProps) {
  if (status === "VERIFIED") {
    return (
      <span
        className={`inline-flex items-center gap-1 ${
          size === "sm" ? "text-xs" : "text-sm"
        } text-green-400 font-semibold`}
        title="Верифицирован"
      >
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          className={size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4"}
        >
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
            clipRule="evenodd"
          />
        </svg>
        {size === "md" && "Verified"}
      </span>
    );
  }

  if (status === "PENDING") {
    return (
      <span
        className={`inline-flex items-center gap-1 ${
          size === "sm" ? "text-xs" : "text-sm"
        } text-yellow-400 font-semibold`}
        title="На проверке"
      >
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          className={size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4"}
        >
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z"
            clipRule="evenodd"
          />
        </svg>
        {size === "md" && "Pending"}
      </span>
    );
  }

  return null;
}
