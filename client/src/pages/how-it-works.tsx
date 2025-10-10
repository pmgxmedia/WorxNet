import { Search, MessageCircle, CheckCircle, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import Navigation from "@/components/navigation";

export default function HowItWorksPage() {
  const steps = [
    {
      icon: Search,
      title: "Search & Filter",
      description: "Browse our directory of verified service providers. Filter by service type, location, ratings, and specializations to find the perfect match for your needs."
    },
    {
      icon: MessageCircle,
      title: "Connect & Communicate",
      description: "Contact providers directly through our platform. Discuss your project requirements, get detailed quotes, and ask questions before making a decision."
    },
    {
      icon: CheckCircle,
      title: "Hire with Confidence",
      description: "Work with peace of mind knowing every provider has been background-checked, professionally verified, and maintains high service standards."
    },
    {
      icon: Star,
      title: "Leave a Review",
      description: "After service completion, share your experience. Your review helps other customers and maintains our community's quality standards."
    }
  ];

  const forProviders = [
    {
      step: "1",
      title: "Apply to Join",
      description: "Submit your application with business details, qualifications, and professional credentials."
    },
    {
      step: "2",
      title: "Verification Process",
      description: "Our team conducts thorough background checks, verifies credentials, and validates your business license and insurance."
    },
    {
      step: "3",
      title: "Get Approved",
      description: "Once verified, you'll be listed on our platform with a verified badge and can start receiving customer enquiries."
    },
    {
      step: "4",
      title: "Grow Your Business",
      description: "Connect with customers actively seeking your services. Build your reputation through quality work and positive reviews."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="how-it-works-title">
            How WorxNet Works
          </h1>
          <p className="text-xl text-muted-foreground" data-testid="how-it-works-subtitle">
            Connecting South Africans with trusted technical service providers
          </p>
        </div>
      </div>

      {/* For Customers Section */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4" data-testid="customers-title">For Customers</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Finding a trusted service provider has never been easier
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {steps.map((step, index) => {
            const IconComponent = step.icon;
            return (
              <Card key={index} data-testid={`customer-step-${index}`}>
                <CardContent className="pt-6">
                  <div className="mb-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* For Providers Section */}
        <div className="bg-muted/30 p-8 md:p-12 rounded-2xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4" data-testid="providers-title">For Service Providers</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Join our trusted network and grow your business
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {forProviders.map((item, index) => (
              <div key={index} className="text-center" data-testid={`provider-step-${index}`}>
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-2xl">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <a 
              href="/join" 
              className="inline-block bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3 rounded-md font-medium transition-colors"
              data-testid="join-cta-button"
            >
              Apply to Join WorxNet
            </a>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold text-center mb-12" data-testid="benefits-title">
            Why Choose WorxNet?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center" data-testid="benefit-verification">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">100% Verified</h3>
              <p className="text-muted-foreground">
                Every provider undergoes rigorous background checks and professional credential verification
              </p>
            </div>
            <div className="text-center" data-testid="benefit-transparency">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Transparent Reviews</h3>
              <p className="text-muted-foreground">
                Real customer reviews and ratings help you make informed decisions
              </p>
            </div>
            <div className="text-center" data-testid="benefit-support">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Direct Communication</h3>
              <p className="text-muted-foreground">
                Connect directly with providers for quotes, questions, and project discussions
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
