import { useIconSize } from "@/hooks/use-icon-size";
import { IconProps } from "@/types/icon";

export function DocumentCompletedIcon({ size = 40, className = "", color }: IconProps) {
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
      <rect width="40" height="40" rx="10" fill="#16B4A2" />
      {/* Document */}
      <rect
        x="12"
        y="10"
        width="16"
        height="20"
        rx="2"
        fill="white"
        stroke="none"
      />
      {/* Progress indicator line */}
      <rect
        x="14"
        y="26"
        width="12"
        height="2"
        rx="1"
        fill="#E5E5E5"
      />
    </svg>
  );
}
