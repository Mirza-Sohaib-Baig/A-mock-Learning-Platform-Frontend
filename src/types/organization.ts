export interface Organization {
  id: string;
  name: string;
  email: string;
  status: string;
  createdAt: string;
}

export interface OrganizationFilters {
  search: string;
}
