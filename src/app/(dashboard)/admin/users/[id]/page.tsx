import AdminUserDetailPage from "@/components/MainPages/adminUserDetail";

interface AdminUserDetailRouteProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function AdminUserDetailRoute({
  params,
}: AdminUserDetailRouteProps) {
  const { id } = await params;
  return <AdminUserDetailPage userId={id} />;
}
