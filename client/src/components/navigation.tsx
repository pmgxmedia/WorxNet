import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Shield, Menu, ChevronDown, Video, Key, Network, Wifi, Tv } from "lucide-react";
import logoImage from "@assets/generated_images/WorxNet_network_hexagon_logo_512c2765.png";

export default function Navigation() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const serviceCategories = [
    {
      id: "cctv",
      name: "CCTV Installations & Repairs",
      icon: Video,
      slug: "cctv-installations-repairs"
    },
    {
      id: "alarms",
      name: "Alarm Systems",
      icon: Shield,
      slug: "alarm-systems"
    },
    {
      id: "access",
      name: "Access Control",
      icon: Key,
      slug: "access-control"
    },
    {
      id: "network",
      name: "Network Infrastructure",
      icon: Network,
      slug: "network-infrastructure"
    },
    {
      id: "wifi",
      name: "Wi-Fi & Internet Solutions",
      icon: Wifi,
      slug: "wifi-internet-solutions"
    },
    {
      id: "ndi",
      name: "NDI Networks",
      icon: Tv,
      slug: "ndi-networks"
    }
  ];

  const navigationItems = [
    { href: "/", label: "Home" },
    { href: "/providers", label: "Find Providers" },
    { href: "/about", label: "About" },
  ];

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  };

  return (
    <nav className="bg-card/95 backdrop-blur-md border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-2" data-testid="logo-link">
            <div className="w-8 h-8 flex items-center justify-center">
              <img 
                src={logoImage} 
                alt="WorxNet Logo" 
                className="w-8 h-8 object-contain"
              />
            </div>
            <span className="text-xl font-bold text-primary">WorxNet</span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`transition-colors ${
                  isActive(item.href)
                    ? "text-primary font-medium"
                    : "text-foreground hover:text-primary"
                }`}
                data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {item.label}
              </Link>
            ))}
            
            {/* Services Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center space-x-1 text-foreground hover:text-primary transition-colors" data-testid="nav-services-dropdown">
                <span>Services</span>
                <ChevronDown className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64">
                {serviceCategories.map((category) => {
                  const IconComponent = category.icon;
                  return (
                    <DropdownMenuItem key={category.id} asChild>
                      <Link
                        href={`/providers?serviceType=${category.id}`}
                        className="flex items-center space-x-3 p-3 cursor-pointer"
                        data-testid={`dropdown-service-${category.id}`}
                      >
                        <IconComponent className="h-4 w-4 text-primary" />
                        <span className="text-sm">{category.name}</span>
                      </Link>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
            <Link 
              href="/join" 
              className="bg-accent text-accent-foreground hover:opacity-90 px-4 py-2 rounded-md font-medium transition-opacity"
              data-testid="list-business-button"
            >
              List Your Business
            </Link>
          </div>

          {/* Mobile Navigation */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" data-testid="mobile-menu-button">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px]">
              <div className="flex flex-col space-y-4 mt-8">
                {navigationItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`text-left py-2 px-4 rounded-lg transition-colors ${
                      isActive(item.href)
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    }`}
                    onClick={() => setIsOpen(false)}
                    data-testid={`mobile-nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {item.label}
                  </Link>
                ))}
                
                {/* Mobile Services Section */}
                <div className="border-t border-border pt-4">
                  <div className="text-sm font-medium text-muted-foreground px-4 mb-2">Services</div>
                  {serviceCategories.map((category) => {
                    const IconComponent = category.icon;
                    return (
                      <Link
                        key={category.id}
                        href={`/providers?serviceType=${category.id}`}
                        className="flex items-center space-x-3 py-2 px-4 rounded-lg hover:bg-muted transition-colors"
                        onClick={() => setIsOpen(false)}
                        data-testid={`mobile-service-${category.id}`}
                      >
                        <IconComponent className="h-4 w-4 text-primary" />
                        <span className="text-sm">{category.name}</span>
                      </Link>
                    );
                  })}
                </div>
                <Link 
                  href="/join" 
                  className="bg-accent text-accent-foreground hover:opacity-90 px-4 py-2 rounded-md font-medium transition-opacity mt-4 text-center"
                  data-testid="mobile-list-business-button"
                  onClick={() => setIsOpen(false)}
                >
                  List Your Business
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
