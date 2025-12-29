import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Resource } from "@/types/resource";
import { ResourceActions } from "./resource-actions";
import { Resource as ApiResource } from "@/services/resources-api";

interface ResourcesTableProps {
  resources: Resource[];
  apiResources: ApiResource[]; // Add this to pass full API resource data
  selectedResources: string[];
  onSelectResource: (resourceId: string) => void;
  onSelectAll: (selected: boolean) => void;
  isLoading?: boolean;
}

export function ResourcesTable({
  resources,
  apiResources,
  selectedResources,
  onSelectResource,
  onSelectAll,
  isLoading = false,
}: ResourcesTableProps) {
  const allSelected =
    resources.length > 0 && selectedResources.length === resources.length;

  return (
    <div className="border border-[#E4E4E4] dark:border-border rounded-[10px] bg-white dark:bg-card">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-[#E4E4E4] dark:border-border">
            <TableHead className="w-12 pl-[22px] hidden">
              <Checkbox
                checked={allSelected}
                onCheckedChange={onSelectAll}
              />
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Name
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Related to (Course)
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Uploaded by
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Tag
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Format
            </TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8">
                <div className="flex items-center justify-center">
                  <div className="relative mr-3">
                    <div className="w-6 h-6 rounded-full border-2 border-gray-300"></div>
                    <div className="absolute inset-0 w-6 h-6 rounded-full border-2 border-blue-600 border-t-transparent animate-spin"></div>
                  </div>
                  <span className="text-sm text-gray-600 dark:text-muted-foreground">Loading resources...</span>
                </div>
              </TableCell>
            </TableRow>
          ) : resources.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8 text-gray-500 dark:text-muted-foreground">
                No resources found
              </TableCell>
            </TableRow>
          ) : (
            resources.map((resource, index) => {
              const apiResource = apiResources[index];
              return (
                <TableRow
                  key={resource.id}
                  className="border-b border-[#E4E4E4] dark:border-border last:border-b-0 hover:bg-gray-50 dark:hover:bg-muted"
                >
                  <TableCell className="pl-[22px] hidden">
                    <Checkbox
                      checked={selectedResources.includes(resource.id)}
                      onCheckedChange={() => onSelectResource(resource.id)}
                    />
                  </TableCell>
                  <TableCell className="text-[#333] dark:text-foreground text-xs font-medium leading-[13px]">
                    {resource.name}
                  </TableCell>
                  <TableCell className="text-[#333] dark:text-foreground text-xs font-medium leading-[13px]">
                    {resource.relatedToCourse}
                  </TableCell>
                  <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                    {resource.uploadedBy}
                  </TableCell>
                  <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                    {resource.tag}
                  </TableCell>
                  <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                    {resource.format}
                  </TableCell>
                  <TableCell>
                    {apiResource && (
                      <ResourceActions
                        resource={apiResource}
                      />
                    )}
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
