import { Header } from "@/components/header";

interface CourseHeaderProps {
  title?: string;
}

export function CourseHeader({ title = "User Courses" }: CourseHeaderProps) {
  return (
    <Header>
      <div>
        <h5 className="font-semibold text-base text-black">{title}</h5>
      </div>
    </Header>
  );
}
