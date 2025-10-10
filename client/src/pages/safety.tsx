import { Shield, Lock, Eye, FileText, AlertCircle, CheckCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import Navigation from "@/components/navigation";

export default function SafetyStandardsPage() {
  const standards = [
    {
      icon: Shield,
      title: "Installation Safety",
      description: "All electrical and technical installations must comply with SABS standards and South African National Building Regulations."
    },
    {
      icon: Lock,
      title: "Data Security",
      description: "Providers must follow POPIA compliance for handling customer data and maintain strict confidentiality protocols."
    },
    {
      icon: Eye,
      title: "Quality Assurance",
      description: "Regular audits and quality checks ensure providers maintain high standards of workmanship and service delivery."
    },
    {
      icon: FileText,
      title: "Documentation",
      description: "Proper documentation, warranties, and compliance certificates required for all installations and services."
    }
  ];

  const safetyProtocols = [
    "SABS 0142 electrical wiring compliance",
    "PSIRA registration for security installations",
    "OHS Act workplace safety standards",
    "POPIA data protection compliance",
    "Insurance and liability coverage",
    "Quality workmanship guarantees",
    "Proper equipment testing and certification",
    "Customer property protection protocols"
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Shield className="w-16 h-16 text-primary mx-auto mb-6" />
          <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="safety-title">
            Safety Standards
          </h1>
          <p className="text-xl text-muted-foreground" data-testid="safety-subtitle">
            Ensuring compliance, quality, and safety in every service
          </p>
        </div>
      </div>

      {/* Standards Section */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4" data-testid="standards-title">
            Our Safety Framework
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            WorxNet providers must adhere to strict safety and quality standards
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-20">
          {standards.map((standard, index) => {
            const IconComponent = standard.icon;
            return (
              <Card key={index} data-testid={`standard-${index}`}>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">{standard.title}</h3>
                      <p className="text-muted-foreground">{standard.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Compliance Requirements */}
        <div className="bg-muted/30 p-8 md:p-12 rounded-2xl mb-20">
          <h2 className="text-3xl font-bold mb-8 text-center" data-testid="compliance-title">
            Mandatory Compliance Standards
          </h2>
          <div className="grid md:grid-cols-2 gap-4 max-w-4xl mx-auto">
            {safetyProtocols.map((protocol, index) => (
              <div key={index} className="flex items-start gap-3" data-testid={`protocol-${index}`}>
                <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-muted-foreground">{protocol}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Industry Specific Standards */}
        <div>
          <h2 className="text-3xl font-bold mb-8 text-center" data-testid="industry-standards-title">
            Industry-Specific Requirements
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card data-testid="security-standards">
              <CardContent className="pt-6">
                <h3 className="text-xl font-semibold mb-4">Security Systems</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• PSIRA Grade A-E installer registration</li>
                  <li>• SAIDSA membership compliance</li>
                  <li>• Certified alarm and CCTV installation</li>
                  <li>• Access control system certification</li>
                  <li>• Regular equipment testing and maintenance</li>
                </ul>
              </CardContent>
            </Card>

            <Card data-testid="network-standards">
              <CardContent className="pt-6">
                <h3 className="text-xl font-semibold mb-4">Network Infrastructure</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Structured cabling certification (EIA/TIA)</li>
                  <li>• Network equipment vendor certifications</li>
                  <li>• Data center standards compliance</li>
                  <li>• Cybersecurity best practices</li>
                  <li>• Proper cable management and labeling</li>
                </ul>
              </CardContent>
            </Card>

            <Card data-testid="electrical-standards">
              <CardContent className="pt-6">
                <h3 className="text-xl font-semibold mb-4">Electrical Work</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Wireman's license for electrical work</li>
                  <li>• SABS 0142-1 wiring code compliance</li>
                  <li>• Certificate of Compliance (CoC) issuance</li>
                  <li>• Earth leakage and surge protection</li>
                  <li>• Proper grounding and bonding</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Customer Safety Tips */}
        <div className="mt-20 bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900 p-8 rounded-2xl">
          <div className="flex items-start gap-4 mb-6">
            <AlertCircle className="w-8 h-8 text-orange-500 flex-shrink-0" />
            <div>
              <h3 className="text-2xl font-semibold mb-2" data-testid="safety-tips-title">
                Safety Tips for Customers
              </h3>
              <p className="text-muted-foreground">
                Protect yourself by following these guidelines when working with service providers
              </p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <ul className="space-y-2 text-muted-foreground">
              <li>✓ Always verify provider credentials and licenses</li>
              <li>✓ Request written quotes and detailed specifications</li>
              <li>✓ Ensure proper insurance coverage is in place</li>
              <li>✓ Ask for Certificates of Compliance where required</li>
            </ul>
            <ul className="space-y-2 text-muted-foreground">
              <li>✓ Never pay full amount upfront</li>
              <li>✓ Get warranties and guarantees in writing</li>
              <li>✓ Verify equipment is certified and compliant</li>
              <li>✓ Report any safety concerns immediately</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
