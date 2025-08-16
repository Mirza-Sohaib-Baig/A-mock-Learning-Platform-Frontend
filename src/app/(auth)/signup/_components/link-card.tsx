"use client";
import { ArrowRight, Clock4 } from "lucide-react";
import Link from "next/link";

type LinkCardParentProps = {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
};

function LinkCardParent({ href, onClick, children }: LinkCardParentProps) {
  if (href && onClick) {
    throw new Error("href and onClick cannot be used together");
  }

  if (href) {
    return (
      <Link
        href={href}
        className="block border border-input rounded-lg px-6 py-4 flex flex-col lg:gap-4 gap-2 text-left hover:shadow-md transition-all duration-300"
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      onClick={onClick}
      className="cursor-pointer block border border-input rounded-lg px-6 py-4 flex flex-col lg:gap-4 gap-2 text-left hover:shadow-md transition-all duration-300"
    >
      {children}
    </button>
  );
}

type LinkCardProps = {
  title: string;
  description: string;
  linkText?: string;
  time?: string;
  icon: React.ReactNode;
  onClick?: () => void;
  href?: string;
};

export function LinkCard({
  href,
  title,
  description,
  linkText,
  time,
  icon,
  onClick,
}: LinkCardProps) {
  return (
    <LinkCardParent href={href} onClick={onClick}>
      <div className="lg:flex items-center justify-between">
        <div className="flex items-center gap-2 mb-2 lg:mb-0">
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
      <p className="text-sm text-gray-600">{description}</p>
      {time && (
        <div className="flex items-center gap-2">
          <Clock4 className="size-4 text-gray-500" />
          <span className="text-xs text-gray-500">{time}</span>
        </div>
      )}
    </LinkCardParent>
  );
}
