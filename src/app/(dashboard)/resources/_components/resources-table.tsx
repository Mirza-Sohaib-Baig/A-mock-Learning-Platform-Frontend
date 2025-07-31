import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Resource } from "@/types/resource";
import { MoreHorizontal } from "lucide-react";

interface ResourcesTableProps {
  resources: Resource[];
  selectedResources: string[];
  onSelectResource: (resourceId: string) => void;
  onSelectAll: (selected: boolean) => void;
}

export function ResourcesTable({
  resources,
  selectedResources,
  onSelectResource,
  onSelectAll,
}: ResourcesTableProps) {
  const allSelected =
    resources.length > 0 && selectedResources.length === resources.length;

  return (
    <div className="border border-[#E4E4E4] rounded-[10px] bg-white">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-[#E4E4E4]">
            <TableHead className="w-12 pl-[22px]">
              <Checkbox
                checked={allSelected}
                onCheckedChange={onSelectAll}
              />
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Name
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Related to (Course)
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Uploaded by
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Tag
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Format
            </TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {resources.map((resource) => (
            <TableRow
              key={resource.id}
              className="border-b border-[#E4E4E4] last:border-b-0 hover:bg-gray-50"
            >
              <TableCell className="pl-[22px]">
                <Checkbox
                  checked={selectedResources.includes(resource.id)}
                  onCheckedChange={() => onSelectResource(resource.id)}
                />
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium leading-[13px]">
                {resource.name}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium leading-[13px]">
                {resource.relatedToCourse}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {resource.uploadedBy}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {resource.tag}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {resource.format}
              </TableCell>
              <TableCell>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-[#989898] hover:bg-gray-100"
                >
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
