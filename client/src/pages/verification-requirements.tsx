import { FileCheck, Shield, Award, Briefcase, CheckCircle, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import Navigation from "@/components/navigation";

export default function VerificationRequirementsPage() {
  const requirements = [
    {
      icon: Briefcase,
      title: "Business Documentation",
      items: [
        "Valid business registration (CIPC certificate)",
        "Tax compliance status (SARS)",
        "Company bank account details",
        "Proof of physical business address"
      ]
    },
    {
      icon: Shield,
      title: "Insurance & Licensing",
      items: [
        "Professional liability insurance (minimum R5 million)",
        "Public liability insurance coverage",
        "Workers compensation (if applicable)",
        "Industry-specific licenses (PSIRA, Wireman's, etc.)"
      ]
    },
    {
      icon: Award,
      title: "Professional Credentials",
      items: [
        "Technical qualifications and certifications",
        "Minimum 2 years industry experience",
        "Professional association memberships",
        "Vendor certifications (if applicable)"
      ]
    },
    {
      icon: FileCheck,
      title: "Verification Documents",
      items: [
        "Owner/Director ID documents",
        "Criminal background check clearance",
        "Client references (minimum 3)",
        "Portfolio of completed work"
      ]
    }
  ];

  const processSteps = [
    {
      step: "1",
      title: "Submit Application",
      description: "Complete the online application form with all required business information and upload supporting documents."
    },
    {
      step: "2",
      title: "Document Review",
      description: "Our verification team reviews all submitted documents, business licenses, and insurance certificates."
    },
    {
      step: "3",
      title: "Background Checks",
      description: "Comprehensive background screening including criminal record checks and professional credential verification."
    },
    {
      step: "4",
      title: "Reference Validation",
      description: "We contact your provided references to verify work quality and professional reputation."
    },
    {
      step: "5",
      title: "Final Approval",
      description: "Upon successful completion, you'll be approved and added to our verified provider directory."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Shield className="w-16 h-16 text-primary mx-auto mb-6" />
          <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="requirements-title">
            Verification Requirements
          </h1>
          <p className="text-xl text-muted-foreground" data-testid="requirements-subtitle">
            What you need to join WorxNet as a verified service provider
          </p>
        </div>
      </div>

      {/* Requirements Section */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4" data-testid="requirements-section-title">
            Required Documentation
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            To ensure the highest standards, all providers must meet these requirements
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-20">
          {requirements.map((req, index) => {
            const IconComponent = req.icon;
            return (
              <Card key={index} data-testid={`requirement-${index}`}>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mt-2">{req.title}</h3>
                  </div>
                  <ul className="space-y-2 ml-16">
                    {req.items.map((item, itemIndex) => (
                      <li key={itemIndex} className="flex items-start gap-2 text-muted-foreground">
                        <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Verification Process */}
        <div className="bg-muted/30 p-8 md:p-12 rounded-2xl mb-20">
          <h2 className="text-3xl font-bold mb-12 text-center" data-testid="process-title">
            Verification Process
          </h2>
          <div className="grid md:grid-cols-5 gap-6">
            {processSteps.map((step, index) => (
              <div key={index} className="text-center" data-testid={`process-step-${index}`}>
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-2xl">
                  {step.step}
                </div>
                <h3 className="font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Industry Specific Requirements */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold mb-8 text-center" data-testid="industry-requirements-title">
            Industry-Specific Requirements
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card data-testid="security-requirements">
              <CardContent className="pt-6">
                <h3 className="text-xl font-semibold mb-4">Security Systems</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>PSIRA registration (Grade A-E)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>SAIDSA membership</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>Alarm system installation certification</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>CCTV installation qualification</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card data-testid="network-requirements">
              <CardContent className="pt-6">
                <h3 className="text-xl font-semibold mb-4">Network Infrastructure</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>Network engineering certification</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>Structured cabling qualification</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>Vendor certifications (Cisco, Ubiquiti, etc.)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>Wi-Fi system design experience</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card data-testid="electrical-requirements">
              <CardContent className="pt-6">
                <h3 className="text-xl font-semibold mb-4">Electrical Work</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>Valid Wireman's license</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>SABS 0142 compliance knowledge</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>Certificate of Compliance (CoC) authorization</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>Electrical contracting registration</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Important Notice */}
        <Card className="bg-orange-50 dark:bg-orange-950/20 border-orange-200 dark:border-orange-900" data-testid="notice-card">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <AlertCircle className="w-8 h-8 text-orange-500 flex-shrink-0" />
              <div>
                <h3 className="text-xl font-semibold mb-3">Important Information</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Verification typically takes 5-7 business days after all documents are submitted</li>
                  <li>• Incomplete applications will be returned for additional information</li>
                  <li>• All providers undergo ongoing monitoring and periodic re-verification</li>
                  <li>• False information will result in immediate disqualification and possible legal action</li>
                  <li>• There is a one-time verification fee of R1,500 (non-refundable)</li>
                </ul>
                <div className="mt-6">
                  <a 
                    href="/join" 
                    className="inline-block bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3 rounded-md font-medium transition-colors"
                    data-testid="apply-button"
                  >
                    Start Your Application
                  </a>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
