"use client";

import { use } from "react";
import RoleForm from "../../_components/role-form";

export default function EditRole({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  
  return <RoleForm mode="edit" roleId={id} />;
} 