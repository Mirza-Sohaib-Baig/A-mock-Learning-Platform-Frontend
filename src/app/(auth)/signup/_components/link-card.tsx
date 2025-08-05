import { ArrowRight, Clock4 } from "lucide-react";
import Link from "next/link";

interface LinkCardProps {
  href: string;
  title: string;
  description: string;
  linkText?: string;
  time?: string;
  icon: React.ReactNode;
}

export function LinkCard({
  href,
  title,
  description,
  linkText,
  time,
  icon,
}: LinkCardProps) {
  return (
    <Link
      href={href}
      className="block border border-input rounded-lg px-6 py-4 flex flex-col gap-4 text-left hover:shadow-md transition-all duration-300"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon}
          <h4 className="font-semibold text-gray-800 text-base">{title}</h4>
        </div>
        <div className="text-xs flex items-center gap-2 text-primary">
          <span>{linkText}</span>
          <span className="text-white bg-primary rounded-full p-1">
            <ArrowRight className="size-3" />
          </span>
        </div>
      </div>
      <p className="text-sm text-gray-600">
        {description}
      </p>
      {time && (
        <div className="flex items-center gap-2">
          <Clock4 className="size-4 text-gray-500" />
          <span className="text-xs text-gray-500">{time}</span>
        </div>
      )}
    </Link>
  );
}
