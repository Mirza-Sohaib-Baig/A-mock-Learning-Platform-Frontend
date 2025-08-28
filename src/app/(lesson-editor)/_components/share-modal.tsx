import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Copy, Check, Share2 } from "lucide-react";

export function ShareModal({
	open,
	onOpenChange,
	courseUrl,
	copied,
	onCopy,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	courseUrl: string;
	copied: boolean;
	onCopy: () => void;
}) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				className="sm:max-w-md"
				onOpenAutoFocus={(e) => e.preventDefault()}
			>
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<Share2 className="w-5 h-5" />
						Share Course Editor
					</DialogTitle>
					<DialogDescription>
						Share this link with others to collaborate on the course content.
					</DialogDescription>
				</DialogHeader>

				<div className="space-y-4">
					<div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border">
						<input
							type="text"
							value={courseUrl}
							readOnly
							className="flex-1 bg-transparent text-sm text-gray-600 outline-none"
						/>
						<Button
							size="sm"
							variant="outline"
							onClick={onCopy}
							className="flex items-center gap-2"
						>
							{copied ? (
								<>
									<Check className="w-4 h-4 text-green-600" />
									Copied!
								</>
							) : (
								<>
									<Copy className="w-4 h-4" />
									Copy
								</>
							)}
						</Button>
					</div>

					<div className="text-xs text-gray-500">
						Anyone with this link can access the course editor. Make sure to share it only with trusted collaborators.
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}