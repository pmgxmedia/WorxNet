import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/navigation";
import { Shield, Users, CheckCircle, Award, Target, Heart } from "lucide-react";

export default function About() {
  const stats = [
    { label: "Verified Providers", value: "500+", icon: Users },
    { label: "Background Checks", value: "100%", icon: CheckCircle },
    { label: "Customer Satisfaction", value: "98%", icon: Award },
    { label: "Service Categories", value: "6", icon: Target },
  ];

  const values = [
    {
      icon: Shield,
      title: "Trust & Security",
      description: "Every provider undergoes comprehensive background checks and verification processes to ensure your safety and peace of mind."
    },
    {
      icon: CheckCircle,
      title: "Quality Assurance",
      description: "We maintain strict standards and continuously monitor provider performance to deliver exceptional service quality."
    },
    {
      icon: Users,
      title: "Customer First",
      description: "Your needs are our priority. We facilitate direct communication and ensure transparent, reliable service delivery."
    },
    {
      icon: Heart,
      title: "Community Impact",
      description: "Supporting local South African businesses while protecting consumers from fraud and substandard service."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero Section */}
      <section className="py-16 px-4 bg-gradient-to-b from-primary/5 to-background">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="about-hero-title">
            About WorxNet
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto" data-testid="about-hero-description">
            South Africa's premier marketplace for verified technical service providers, 
            connecting consumers with trusted professionals while eliminating fraud and ensuring quality.
          </p>
          <Badge variant="secondary" className="text-sm px-4 py-2" data-testid="about-hero-badge">
            Protecting South African Consumers Since 2024
          </Badge>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6" data-testid="mission-title">Our Mission</h2>
              <p className="text-lg text-muted-foreground mb-6" data-testid="mission-description-1">
                WorxNet was born from a critical need in the South African market: protecting consumers 
                from fraudulent service providers while connecting them with genuine, qualified professionals.
              </p>
              <p className="text-lg text-muted-foreground mb-6" data-testid="mission-description-2">
                We address the growing problem of consumer fraud in technical services by maintaining 
                a curated directory of background-checked and verified service providers specializing 
                in security systems, network infrastructure, and technical installations.
              </p>
              <p className="text-lg text-muted-foreground" data-testid="mission-description-3">
                Every provider on our platform undergoes rigorous verification, including background 
                checks, professional credential validation, and ongoing performance monitoring.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat, index) => {
                const IconComponent = stat.icon;
                return (
                  <Card key={index} className="text-center p-6" data-testid={`stat-card-${index}`}>
                    <CardContent className="p-0">
                      <IconComponent className="h-8 w-8 text-primary mx-auto mb-2" />
                      <div className="text-2xl font-bold text-primary mb-1">{stat.value}</div>
                      <div className="text-sm text-muted-foreground">{stat.label}</div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Services Overview */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4" data-testid="services-overview-title">
              Expert Technical Services
            </h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto" data-testid="services-overview-description">
              We specialize in connecting you with verified professionals across critical 
              technical service areas that require expertise, reliability, and trust.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6" data-testid="service-security">
              <CardContent className="p-0">
                <Shield className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">Security Systems</h3>
                <p className="text-muted-foreground mb-4">
                  CCTV installations, alarm systems, and access control solutions 
                  from certified security professionals.
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Professional CCTV installation & maintenance</li>
                  <li>• Advanced alarm system setup</li>
                  <li>• Smart access control solutions</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="p-6" data-testid="service-network">
              <CardContent className="p-0">
                <Target className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">Network Infrastructure</h3>
                <p className="text-muted-foreground mb-4">
                  Enterprise networking, server setup, and IT infrastructure 
                  solutions for businesses of all sizes.
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Enterprise network design & setup</li>
                  <li>• Wi-Fi optimization & troubleshooting</li>
                  <li>• Server infrastructure management</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="p-6" data-testid="service-broadcast">
              <CardContent className="p-0">
                <Users className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">Broadcast Solutions</h3>
                <p className="text-muted-foreground mb-4">
                  Professional NDI networks and video over IP solutions 
                  for broadcasting and media production.
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• NDI network implementation</li>
                  <li>• Video over IP networking</li>
                  <li>• Broadcast system integration</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4" data-testid="values-title">Our Core Values</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto" data-testid="values-description">
              These principles guide everything we do, from provider verification to customer service.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {values.map((value, index) => {
              const IconComponent = value.icon;
              return (
                <Card key={index} className="p-6 hover:shadow-lg transition-shadow" data-testid={`value-card-${index}`}>
                  <CardContent className="p-0">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <IconComponent className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold mb-2">{value.title}</h3>
                        <p className="text-muted-foreground">{value.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4" data-testid="how-it-works-title">How WorxNet Works</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto" data-testid="how-it-works-description">
              Our streamlined process ensures you connect with the right verified professional for your needs.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center" data-testid="step-1">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
                1
              </div>
              <h3 className="text-xl font-semibold mb-3">Search & Filter</h3>
              <p className="text-muted-foreground">
                Browse our verified providers by service type, location, ratings, 
                and specializations to find the perfect match.
              </p>
            </div>

            <div className="text-center" data-testid="step-2">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
                2
              </div>
              <h3 className="text-xl font-semibold mb-3">Connect & Communicate</h3>
              <p className="text-muted-foreground">
                Contact providers directly through our platform, discuss your 
                requirements, and get detailed quotes for your project.
              </p>
            </div>

            <div className="text-center" data-testid="step-3">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
                3
              </div>
              <h3 className="text-xl font-semibold mb-3">Quality Service</h3>
              <p className="text-muted-foreground">
                Work with confidence knowing every provider is verified, 
                background-checked, and committed to quality service delivery.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4" data-testid="cta-title">
            Ready to Find Your Trusted Professional?
          </h2>
          <p className="text-lg text-muted-foreground mb-8" data-testid="cta-description">
            Join thousands of satisfied customers who trust WorxNet for their technical service needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href="/providers" 
              className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3 rounded-md font-medium transition-colors inline-block"
              data-testid="cta-find-providers"
            >
              Find Providers
            </a>
            <a 
              href="/join" 
              className="bg-accent text-accent-foreground hover:opacity-90 px-8 py-3 rounded-md font-medium transition-opacity inline-block"
              data-testid="cta-join-as-provider"
            >
              Join as Provider
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}