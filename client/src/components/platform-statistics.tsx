import { useQuery } from "@tanstack/react-query";

interface PlatformStats {
  totalProviders: number;
  verifiedProviders: number;
  premiumProviders: number;
  totalEnquiries: number;
  newEnquiries: number;
  assignedEnquiries: number;
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
}

export default function PlatformStatistics() {
  const { data: stats, isLoading } = useQuery<PlatformStats>({
    queryKey: ["/api/stats"],
    retry: false,
  });

  if (isLoading) {
    return (
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Platform Statistics</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Real-time data from the WorxNet platform
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[1, 2, 3].map((i) => (
              <div key={i} className="text-center p-6 bg-card rounded-lg border">
                <div className="w-16 h-8 bg-muted rounded mx-auto mb-2 animate-pulse"></div>
                <div className="w-24 h-4 bg-muted rounded mx-auto animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!stats) {
    return null;
  }

  const platformStats = [
    {
      value: `${stats.verifiedProviders}+`,
      label: "Verified Providers",
      testId: "stat-verified-providers"
    },
    {
      value: `${stats.totalEnquiries}+`,
      label: "Customer Enquiries",
      testId: "stat-total-enquiries"
    },
    {
      value: stats.totalProviders > 0 ? 
        `${((stats.verifiedProviders / stats.totalProviders) * 100).toFixed(1)}%` : 
        "100%",
      label: "Verification Rate",
      testId: "stat-verification-rate"
    }
  ];

  return (
    <section className="py-16 px-4 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Platform Statistics</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Real-time data from the WorxNet platform
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {platformStats.map((stat, index) => (
            <div key={index} className="text-center p-6 bg-card rounded-lg border shadow-sm" data-testid={stat.testId}>
              <div className="text-4xl font-bold text-primary mb-2">{stat.value}</div>
              <div className="text-muted-foreground text-lg">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}