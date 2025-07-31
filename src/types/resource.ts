export interface Resource {
  id: string;
  name: string;
  relatedToCourse: string;
  uploadedBy: string;
  tag: string;
  format: string;
}

export interface ResourceFilters {
  search: string;
}
