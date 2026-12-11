import { getDashboardOverview } from "@/actions/analytics";
import UnifiedDashboard from "@/components/dashboard/UnifiedDashboard";
import { getAuthenticatedUser } from "@/config/useAuth";

export default async function Dashboard() {
  const analytics = (await getDashboardOverview()) || [];

  const user = await getAuthenticatedUser();
  const userPermissions = user.permissions;

  const hasPermission = userPermissions.includes("dashboard.read");
 
  /* if(!hasPermission){
    return  <DefaultUserDashboard user={user} />
  } */
  if(!hasPermission){
    return  <UnifiedDashboard user={user} />
  }


  return (
    <main>
      <div className="space-y-6">
        <div className="space-y-1 mb-4">
          <h2 className="text-2xl font-semibold tracking-tight">
           Org Name: {user?.orgName?? ""}
          </h2>
          <p className="text-sm text-muted-foreground">
            Org ID : {user.orgId}
          </p>
        </div>

        {/* <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          {analytics.map((item, i) => (
            <OverViewCard item={item} key={i} />
          ))}
        </div> */}
      </div>

      <UnifiedDashboard user={user} />
      {/* <DashboardMain /> */}
    </main>
  );
}
