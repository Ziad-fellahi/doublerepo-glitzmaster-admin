import AdminUserEditPage from "@/components/MainPages/adminUserEdit";

interface AdminUserEditRouteProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function AdminUserEditRoute({
  params,
}: AdminUserEditRouteProps) {
  const { id } = await params;
  return <AdminUserEditPage userId={id} />;
}
