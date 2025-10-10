import { HelpCircle, Book, MessageCircle, Phone, Mail, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Navigation from "@/components/navigation";

export default function SupportCenterPage() {
  const supportOptions = [
    {
      icon: Phone,
      title: "Phone Support",
      description: "Speak directly with our support team",
      action: "Call +27 (0) 11 123 4567",
      hours: "Mon-Fri 8:00 AM - 6:00 PM"
    },
    {
      icon: Mail,
      title: "Email Support",
      description: "Send us a detailed message",
      action: "support@worxnet.co.za",
      hours: "24-hour response time"
    },
    {
      icon: MessageCircle,
      title: "Live Chat",
      description: "Chat with our support team",
      action: "Start Chat",
      hours: "Mon-Fri 9:00 AM - 5:00 PM"
    },
    {
      icon: FileText,
      title: "Submit a Ticket",
      description: "Create a support ticket",
      action: "Open Ticket",
      hours: "Tracked and prioritized"
    }
  ];

  const customerFaqs = [
    {
      question: "How do I find a service provider?",
      answer: "Visit our Providers page, use filters to narrow down by service type, location, and ratings. Click on any provider to view their full profile and contact them directly."
    },
    {
      question: "Are all providers verified?",
      answer: "Yes! Every provider on WorxNet undergoes rigorous verification including background checks, credential validation, and professional license verification before being approved."
    },
    {
      question: "How do I request a service?",
      answer: "You can request a service directly from a provider's profile page. Fill out the service request form with your details and requirements. The provider will receive your request and contact you."
    },
    {
      question: "What if I'm not satisfied with a provider's service?",
      answer: "Contact us immediately through our support channels. We take all complaints seriously and will investigate the matter. You can also leave an honest review to help other customers."
    },
    {
      question: "How does pricing work?",
      answer: "Each provider sets their own starting prices. You can see base prices on their profiles, but final quotes will depend on your specific requirements. We recommend getting quotes from multiple providers."
    },
    {
      question: "Is my personal information safe?",
      answer: "Absolutely. We comply with POPIA (Protection of Personal Information Act) and use industry-standard encryption to protect your data. We never share your information without consent."
    }
  ];

  const providerFaqs = [
    {
      question: "How do I apply to become a provider?",
      answer: "Visit our 'Join as Provider' page and complete the application form. You'll need to provide business documentation, insurance certificates, professional credentials, and references."
    },
    {
      question: "What are the verification requirements?",
      answer: "You need valid business registration, professional liability insurance, relevant licenses and certifications, minimum 2 years experience, and must pass background checks. See our Verification Requirements page for details."
    },
    {
      question: "How long does verification take?",
      answer: "Verification typically takes 5-7 business days after all required documents are submitted. We'll keep you updated throughout the process."
    },
    {
      question: "What are the fees?",
      answer: "There's a one-time verification fee of R1,500. No monthly fees or commissions. You keep 100% of what you earn from customer engagements."
    },
    {
      question: "How do I receive customer enquiries?",
      answer: "Once approved, customers can send you service requests directly through the platform. You'll receive email notifications and can respond to enquiries through your provider dashboard."
    },
    {
      question: "Can I update my profile and services?",
      answer: "Yes! Access your provider dashboard to update your profile, services offered, coverage areas, business hours, and pricing information at any time."
    }
  ];

  const resources = [
    {
      icon: Book,
      title: "Knowledge Base",
      description: "Comprehensive guides and tutorials",
      link: "#"
    },
    {
      icon: FileText,
      title: "Terms of Service",
      description: "Platform terms and conditions",
      link: "#"
    },
    {
      icon: HelpCircle,
      title: "Safety Guidelines",
      description: "Safety standards and best practices",
      link: "/safety"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <HelpCircle className="w-16 h-16 text-primary mx-auto mb-6" />
          <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="support-title">
            Support Center
          </h1>
          <p className="text-xl text-muted-foreground" data-testid="support-subtitle">
            Find answers and get help when you need it
          </p>
        </div>
      </div>

      {/* Support Options */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4" data-testid="contact-options-title">
            Get in Touch
          </h2>
          <p className="text-lg text-muted-foreground">
            Choose the support channel that works best for you
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {supportOptions.map((option, index) => {
            const IconComponent = option.icon;
            return (
              <Card key={index} className="hover:shadow-lg transition-shadow" data-testid={`support-option-${index}`}>
                <CardContent className="pt-6 text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <IconComponent className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{option.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{option.description}</p>
                  <p className="text-sm font-medium text-primary mb-1">{option.action}</p>
                  <p className="text-xs text-muted-foreground">{option.hours}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* FAQs Section */}
        <div className="grid md:grid-cols-2 gap-12 mb-20">
          <div>
            <h2 className="text-3xl font-bold mb-8" data-testid="customer-faq-title">
              Customer FAQs
            </h2>
            <Accordion type="single" collapsible className="space-y-4">
              {customerFaqs.map((faq, index) => (
                <AccordionItem key={index} value={`customer-${index}`} data-testid={`customer-faq-${index}`}>
                  <AccordionTrigger className="text-left">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <div>
            <h2 className="text-3xl font-bold mb-8" data-testid="provider-faq-title">
              Provider FAQs
            </h2>
            <Accordion type="single" collapsible className="space-y-4">
              {providerFaqs.map((faq, index) => (
                <AccordionItem key={index} value={`provider-${index}`} data-testid={`provider-faq-${index}`}>
                  <AccordionTrigger className="text-left">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>

        {/* Resources */}
        <div className="bg-muted/30 p-8 md:p-12 rounded-2xl">
          <h2 className="text-3xl font-bold mb-8 text-center" data-testid="resources-title">
            Additional Resources
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {resources.map((resource, index) => {
              const IconComponent = resource.icon;
              return (
                <Card key={index} data-testid={`resource-${index}`}>
                  <CardContent className="pt-6">
                    <IconComponent className="w-10 h-10 text-primary mb-4" />
                    <h3 className="text-lg font-semibold mb-2">{resource.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{resource.description}</p>
                    <a href={resource.link} className="text-sm text-primary hover:underline font-medium">
                      Learn More →
                    </a>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
