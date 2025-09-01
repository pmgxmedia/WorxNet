import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Video, Shield, Key, Network, Wifi, Tv } from "lucide-react";
import { ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const baseServiceCategories = [
  {
    id: "cctv",
    name: "CCTV Installations & Repairs",
    description: "Professional security camera installation, maintenance, and monitoring systems",
    icon: Video,
    slug: "cctv-installations-repairs"
  },
  {
    id: "alarms",
    name: "Alarm Systems",
    description: "Advanced alarm installations, monitoring, and emergency response systems",
    icon: Shield,
    slug: "alarm-systems"
  },
  {
    id: "access",
    name: "Access Control",
    description: "Smart locks, keycard systems, and biometric access solutions",
    icon: Key,
    slug: "access-control"
  },
  {
    id: "network",
    name: "Network Infrastructure",
    description: "Enterprise networking, server setup, and IT infrastructure solutions",
    icon: Network,
    slug: "network-infrastructure"
  },
  {
    id: "wifi",
    name: "Wi-Fi & Internet Solutions",
    description: "Wireless network setup, optimization, and connectivity solutions",
    icon: Wifi,
    slug: "wifi-internet-solutions"
  },
  {
    id: "ndi",
    name: "NDI Networks",
    description: "Professional video over IP networking and broadcast solutions",
    icon: Tv,
    slug: "ndi-networks"
  }
];

export default function ServiceCategories() {
  const [, setLocation] = useLocation();

  // Fetch real service statistics
  const { data: serviceStats, isLoading } = useQuery({
    queryKey: ['/api/service-stats'],
    queryFn: async () => {
      const response = await fetch('/api/service-stats');
      if (!response.ok) {
        throw new Error('Failed to fetch service statistics');
      }
      return await response.json();
    },
  });

  // Combine base categories with real provider counts
  const serviceCategories = baseServiceCategories.map(category => ({
    ...category,
    providerCount: serviceStats?.[category.id as keyof typeof serviceStats] || 0
  }));

  const handleCategoryClick = (serviceId: string) => {
    setLocation(`/providers?serviceType=${serviceId}`);
  };

  return (
    <section id="services" className="py-16 px-4 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Expert Services Available</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            From residential security to enterprise networking, find verified specialists for all your technical needs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {serviceCategories.map((category) => {
            const IconComponent = category.icon;
            return (
              <Card 
                key={category.id}
                className="card-hover cursor-pointer group"
                onClick={() => handleCategoryClick(category.id)}
                data-testid={`service-category-${category.id}`}
              >
                <CardContent className="p-6 bg-[#ede7c7]">
                  <div className="text-accent text-3xl mb-4">
                    <IconComponent className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{category.name}</h3>
                  <p className="text-muted-foreground mb-4">{category.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-accent font-medium">
                      {category.providerCount}+ Providers
                    </span>
                    <ArrowRight className="w-4 h-4 text-primary group-hover:translate-x-1 transition-transform" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
