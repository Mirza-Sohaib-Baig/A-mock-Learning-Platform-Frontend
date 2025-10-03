import { useIconSize } from "@/hooks/use-icon-size";
import { IconProps } from "@/types/icon";

export function DocumentsIcon({ size = 40, className = "", color }: IconProps) {
  const [width, height] = useIconSize(40, 40, size);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={color ? { color } : undefined}
    >
      <rect width="40" height="40" rx="10" fill="#FC9F09" />
      {/* Back document */}
      <rect
        x="12"
        y="8"
        width="16"
        height="20"
        rx="2"
        fill="white"
        stroke="none"
        opacity="0.8"
      />
      {/* Front document */}
      <rect
        x="10"
        y="6"
        width="16"
        height="20"
        rx="2"
        fill="white"
        stroke="none"
      />
      {/* Folded corner */}
      <path
        d="M22 6L26 10L22 10V6Z"
        fill="white"
        stroke="none"
      />
      {/* Text lines on front document */}
      <rect x="12" y="10" width="10" height="1" fill="#E5E5E5" rx="0.5" />
      <rect x="12" y="13" width="8" height="1" fill="#E5E5E5" rx="0.5" />
      <rect x="12" y="16" width="6" height="1" fill="#E5E5E5" rx="0.5" />
    </svg>
  );
}
