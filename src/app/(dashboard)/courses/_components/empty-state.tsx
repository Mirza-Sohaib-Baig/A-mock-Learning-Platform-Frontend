interface EmptyStateProps {
  variant?: "courses" | "favorites" | "search" | "enrolled";
  className?: string;
}

export function EmptyState({
  variant = "courses",
  className = "",
}: EmptyStateProps) {
  const getContent = () => {
    switch (variant) {
      case "favorites":
        return {
          icon: (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
            />
          ),
          title: "No favorite courses yet",
          description:
            "You haven't added any courses to your favorites yet. Start exploring courses and add them to your favorites!",
        };
      case "enrolled":
        return {
          icon: (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          ),
          title: "No enrolled courses yet",
          description:
            "You haven't enrolled in any courses yet. Browse available courses and start learning!",
        };
      case "search":
        return {
          icon: (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          ),
          title: "No courses found",
          description:
            "No courses match your current filters. Try adjusting your search or filters.",
        };
      default:
        return {
          icon: (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
            />
          ),
          title: "No courses available",
          description:
            "There are no courses available at the moment. Please check back later.",
        };
    }
  };

  const content = getContent();

  return (
    <div className={`text-center py-12 ${className}`}>
      <div className="max-w-md mx-auto">
        <div className="text-gray-400 mb-4">
          <svg
            className="mx-auto h-12 w-12"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            {content.icon}
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          {content.title}
        </h3>
        <p className="text-gray-500">{content.description}</p>
      </div>
    </div>
  );
}
