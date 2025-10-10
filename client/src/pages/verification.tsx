import { Shield, FileCheck, Users, Award, CheckCircle, AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import Navigation from "@/components/navigation";

export default function VerificationPage() {
  const verificationSteps = [
    {
      icon: FileCheck,
      title: "Document Verification",
      description: "We verify business licenses, tax compliance, insurance certificates, and professional certifications to ensure legitimacy."
    },
    {
      icon: Shield,
      title: "Background Checks",
      description: "Comprehensive background screening including criminal record checks and identity verification for all providers."
    },
    {
      icon: Users,
      title: "Professional Credentials",
      description: "Validation of technical qualifications, industry certifications, and years of experience in their field."
    },
    {
      icon: Award,
      title: "Quality Standards",
      description: "Assessment of work quality through portfolio reviews, client references, and adherence to industry standards."
    }
  ];

  const verificationChecklist = [
    "Valid business registration and tax compliance",
    "Professional liability insurance",
    "Clear criminal background check",
    "Verified professional certifications",
    "Minimum 2 years industry experience",
    "Client reference verification",
    "Portfolio and work sample review",
    "Health and safety compliance"
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Shield className="w-16 h-16 text-primary mx-auto mb-6" />
          <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="verification-title">
            Our Verification Process
          </h1>
          <p className="text-xl text-muted-foreground" data-testid="verification-subtitle">
            Protecting South African consumers through rigorous provider verification
          </p>
        </div>
      </div>

      {/* Verification Steps */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4" data-testid="steps-title">
            Multi-Layer Verification Process
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Every provider goes through our comprehensive 4-step verification system
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-20">
          {verificationSteps.map((step, index) => {
            const IconComponent = step.icon;
            return (
              <Card key={index} data-testid={`verification-step-${index}`}>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                      <p className="text-muted-foreground">{step.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Verification Checklist */}
        <div className="bg-muted/30 p-8 md:p-12 rounded-2xl mb-20">
          <h2 className="text-3xl font-bold mb-8 text-center" data-testid="checklist-title">
            Verification Requirements
          </h2>
          <div className="grid md:grid-cols-2 gap-4 max-w-4xl mx-auto">
            {verificationChecklist.map((item, index) => (
              <div key={index} className="flex items-start gap-3" data-testid={`checklist-item-${index}`}>
                <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-muted-foreground">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Trust & Safety Section */}
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6" data-testid="trust-safety-title">
              Your Safety is Our Priority
            </h2>
            <p className="text-muted-foreground mb-4">
              Consumer fraud in South Africa's technical services sector is a serious problem. WorxNet addresses this by implementing one of the most rigorous verification processes in the industry.
            </p>
            <p className="text-muted-foreground mb-4">
              We understand that inviting a service provider into your home or business requires trust. That's why we go beyond basic checks to ensure every provider meets our high standards for safety, professionalism, and expertise.
            </p>
            <p className="text-muted-foreground">
              Our verification process is ongoing - providers are monitored continuously, and any complaints or issues are investigated immediately to maintain the integrity of our platform.
            </p>
          </div>
          <Card className="p-8" data-testid="warning-card">
            <CardContent className="p-0">
              <div className="flex items-start gap-4 mb-6">
                <AlertTriangle className="w-8 h-8 text-orange-500 flex-shrink-0" />
                <div>
                  <h3 className="text-xl font-semibold mb-2">Red Flags to Watch For</h3>
                  <p className="text-muted-foreground text-sm">
                    When hiring outside WorxNet, beware of providers who:
                  </p>
                </div>
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Request full payment upfront</li>
                <li>• Cannot provide business registration or insurance</li>
                <li>• Have no verifiable references or portfolio</li>
                <li>• Pressure you to make immediate decisions</li>
                <li>• Lack proper professional certifications</li>
                <li>• Are unwilling to provide written quotes</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
