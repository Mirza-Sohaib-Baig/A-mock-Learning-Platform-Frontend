export interface OrganizationAdmin {
  id: string;
  name: string;
  email: string;
  username: string;
  role: string;
  status: string;
  createdAt: string;
}

export interface OrganizationAdminFilters {
  search: string;
}
