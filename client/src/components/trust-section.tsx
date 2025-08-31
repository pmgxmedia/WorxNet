import { Shield, Star, Phone } from "lucide-react";

export default function TrustSection() {
  const trustFeatures = [
    {
      icon: Shield,
      title: "Background Verified",
      description: "All providers undergo comprehensive background checks, license verification, and professional credentials review."
    },
    {
      icon: Star,
      title: "Quality Guaranteed",
      description: "Real customer reviews, quality guarantees, and professional accountability ensure excellent service delivery."
    },
    {
      icon: Phone,
      title: "24/7 Support",
      description: "Our support team is available around the clock to assist with any issues or concerns about your service."
    }
  ];

  return (
    <section className="py-16 px-4 bg-primary text-primary-foreground">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose Verified Providers?</h2>
          <p className="text-lg text-primary-foreground/90 max-w-3xl mx-auto">
            Every provider on TechTrust SA undergoes rigorous verification to ensure you receive quality service from trusted professionals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {trustFeatures.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <div key={index} className="text-center" data-testid={`trust-feature-${index}`}>
                <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <IconComponent className="w-8 h-8 text-accent" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-primary-foreground/80">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
