import { Card, CardContent } from "@/components/ui/card";

export function ExamTips({ children }: { children: React.ReactNode }) {
  return (
    <Card className="shadow-none bg-transparent">
      <CardContent>
        <ul className="space-y-4">{children}</ul>
      </CardContent>
    </Card>
  );
}

interface ExamTipsItemProps {
  title: string;
  description: string;
  icon: React.ReactNode;
}

export function ExamTipsItem({ title, description, icon }: ExamTipsItemProps) {
  return (
    <li className="flex items-start gap-2">
      <div className="mt-1 rounded-md bg-gradient-faded p-2 text-indigo-600">
        {icon}
      </div>
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </li>
  );
}
