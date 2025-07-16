import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Header() {
  return (
    <header className="flex items-center justify-between border-b px-6 py-2">
      <div>
        <h5 className="font-semibold text-lg">Hello William</h5>
        <p className="text-gray-500 text-sm">Let's Learn somthing new today!</p>
      </div>
      <div className="flex items-center gap-2">
        <Avatar>
          <AvatarImage src="https://github.com/shadcn.png" alt="profile" />
          <AvatarFallback>JH</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
