import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowUpDown, MessageCircle, ThumbsDown, ThumbsUp } from "lucide-react";

type Comment = {
  id: number;
  content: string;
  replyTo: number | null;
  createdAt: Date;
  likes: number;
  dislikes: number;
  user: User;
};

type User = {
  id: number;
  name: string;
  avatar: string;
};

const comments = [
  {
    id: 1,
    content:
      "This career guide gave me a clearer idea of what roles suit my personality. Super helpful!",
    replyTo: null,
    createdAt: new Date(),
    likes: 2,
    dislikes: 0,
    user: {
      id: 1,
      name: "John Doe",
      avatar: "https://github.com/shadcn.png",
    },
  },
  {
    id: 2,
    content:
      "Loved the personality test! It was a great way to understand my strengths and weaknesses.",
    replyTo: null,
    createdAt: new Date(),
    likes: 5,
    dislikes: 0,
    user: {
      id: 2,
      name: "Jane Doe",
      avatar: "https://github.com/IrtizaShipare.png",
    },
  },
];

const CommentItem = ({ comment }: { comment: Comment }) => {
  return (
    <div className="px-4 py-2 flex gap-2 items-start">
      <Avatar>
        <AvatarImage src={comment.user.avatar} />
        <AvatarFallback>{comment.user.name.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex flex-col">
        <p className="font-medium">{comment.user.name}</p>
        <p className="text-muted-foreground">{comment.content}</p>
        <div className="flex gap-4 items-center mt-3 text-muted-foreground">
          <button className="flex items-center gap-1 cursor-pointer">
            <ThumbsUp className="size-4" />
            <p className="text-sm">{comment.likes}</p>
          </button>
          <button className="flex items-center gap-1 cursor-pointer">
            <ThumbsDown className="size-4" />
            <p className="text-sm">{comment.dislikes}</p>
          </button>
          <button className="flex items-center gap-1 cursor-pointer">
            <MessageCircle className="size-4" />
            <p className="text-sm">Reply</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export function CommentsTabContent() {
  return (
    <div className="mt-3 space-y-4">
      <div className="bg-muted rounded-lg p-4 flex flex-col gap-2 items-end">
        <Textarea
          placeholder="Add comment..."
          className="min-h-24 border-none shadow-none w-full resize-none dark:bg-transparent"
        />
        <Button className="w-25">Submit</Button>
      </div>
      <div className="flex justify-between items-center">
        <p className="font-medium">
          Comments <Badge className="rounded-full bg-primary">10</Badge>
        </p>
        <Button variant="ghost" className="text-muted-foreground">
          <ArrowUpDown className="size-4" />
          Most Recent
        </Button>
      </div>
      <div className="flex flex-col gap-2">
        {comments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} />
        ))}
      </div>
    </div>
  );
}
