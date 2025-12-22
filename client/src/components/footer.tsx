import { useState, useRef } from "react";
import { Link } from "wouter";
import { Shield, Facebook, Twitter, Linkedin } from "lucide-react";
import logoImage from "@assets/generated_images/WorxNet_network_hexagon_logo_512c2765.png";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [showAdminLink, setShowAdminLink] = useState(false);
  const lastTapRef = useRef<number>(0);

  const handleCopyrightTap = () => {
    const now = Date.now();
    const timeSinceLastTap = now - lastTapRef.current;
    
    if (timeSinceLastTap < 300 && timeSinceLastTap > 0) {
      setShowAdminLink(true);
      setTimeout(() => setShowAdminLink(false), 5000);
    }
    lastTapRef.current = now;
  };

  const footerSections = [
    {
      title: "Services",
      links: [
        { label: "CCTV Installation", href: "/providers?serviceType=cctv" },
        { label: "Alarm Systems", href: "/providers?serviceType=alarms" },
        { label: "Access Control", href: "/providers?serviceType=access" },
        { label: "Network Infrastructure", href: "/providers?serviceType=network" },
        { label: "Wi-Fi Solutions", href: "/providers?serviceType=wifi" },
        { label: "NDI Networks", href: "/providers?serviceType=ndi" },
      ]
    },
    {
      title: "Company",
      links: [
        { label: "About Us", href: "/about" },
        { label: "How It Works", href: "/how-it-works" },
        { label: "Verification Process", href: "/verification" },
        { label: "Safety Standards", href: "/safety" },
        { label: "Contact", href: "/contact" },
      ]
    },
    {
      title: "For Providers",
      links: [
        { label: "Join as Provider", href: "/join" },
        { label: "Verification Requirements", href: "/verification-requirements" },
        { label: "Provider Dashboard", href: "/dashboard" },
        { label: "Support Center", href: "/support" },
      ]
    }
  ];

  const socialLinks = [
    { icon: Facebook, href: "#", label: "Facebook" },
    { icon: Twitter, href: "#", label: "Twitter" },
    { icon: Linkedin, href: "#", label: "LinkedIn" },
  ];

  return (
    <footer className="bg-card border-t border-border py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <Link href="/" className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 flex items-center justify-center">
                <img 
                  src={logoImage} 
                  alt="WorxNet Logo" 
                  className="w-8 h-8 object-contain"
                />
              </div>
              <span className="text-xl font-bold text-primary">WorxNet</span>
            </Link>
            <p className="text-muted-foreground mb-4">
              South Africa's most trusted platform for verified technical service providers.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social, index) => {
                const IconComponent = social.icon;
                return (
                  <a
                    key={index}
                    href={social.href}
                    className="text-muted-foreground hover:text-primary transition-colors"
                    aria-label={social.label}
                    data-testid={`social-link-${social.label.toLowerCase()}`}
                  >
                    <IconComponent className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          </div>

          {footerSections.map((section, sectionIndex) => (
            <div key={sectionIndex}>
              <h3 className="font-semibold mb-4">{section.title}</h3>
              <ul className="space-y-2 text-muted-foreground">
                {section.links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    <Link
                      href={link.href}
                      className="hover:text-primary transition-colors"
                      data-testid={`footer-link-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-border mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center text-muted-foreground">
            <p 
              onClick={handleCopyrightTap}
              className="cursor-default select-none"
            >
              &copy; {currentYear} WorxNet. All rights reserved. | Privacy Policy | Terms of Service
            </p>
            {showAdminLink && (
              <Link 
                href="/admin" 
                className="text-xs text-red-500 hover:text-red-600 transition-colors mt-2 md:mt-0 animate-in fade-in duration-300"
                data-testid="admin-access-link"
              >
                Admin Access
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
