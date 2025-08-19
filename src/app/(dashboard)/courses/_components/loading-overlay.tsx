interface LoadingOverlayProps {
  isLoading: boolean;
  message?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function LoadingOverlay({
  isLoading,
  message = "Loading...",
  size = "md",
  className = "",
}: LoadingOverlayProps) {
  if (!isLoading) return null;

  const sizeClasses = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };

  const textSizes = {
    sm: "text-sm",
    md: "text-sm",
    lg: "text-base",
  };

  return (
    <div
      className={`absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center ${className}`}
    >
      <div className="text-center">
        <div
          className={`animate-spin rounded-full border-b-2 border-blue-600 mx-auto mb-2 ${sizeClasses[size]}`}
        ></div>
        <p className={`text-gray-600 font-medium ${textSizes[size]}`}>
          {message}
        </p>
      </div>
    </div>
  );
}
