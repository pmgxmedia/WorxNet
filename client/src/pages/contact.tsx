import { useState } from "react";
import { Phone, Mail, MapPin, Clock, Send } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/navigation";

export default function ContactPage() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const contactInfo = [
    {
      icon: Phone,
      title: "Phone",
      details: "+27 (0) 11 123 4567",
      subtext: "Mon-Fri 8:00 AM - 6:00 PM"
    },
    {
      icon: Mail,
      title: "Email",
      details: "support@worxnet.co.za",
      subtext: "We'll respond within 24 hours"
    },
    {
      icon: MapPin,
      title: "Address",
      details: "123 Business Park, Sandton",
      subtext: "Johannesburg, South Africa"
    },
    {
      icon: Clock,
      title: "Business Hours",
      details: "Monday - Friday: 8:00 AM - 6:00 PM",
      subtext: "Saturday: 9:00 AM - 1:00 PM"
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate form submission
    toast({
      title: "Message Sent!",
      description: "We'll get back to you within 24 hours.",
    });

    // Reset form
    setFormData({
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: ''
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="contact-title">
            Contact Us
          </h1>
          <p className="text-xl text-muted-foreground" data-testid="contact-subtitle">
            Have questions? We're here to help
          </p>
        </div>
      </div>

      {/* Contact Information */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {contactInfo.map((info, index) => {
            const IconComponent = info.icon;
            return (
              <Card key={index} data-testid={`contact-info-${index}`}>
                <CardContent className="pt-6 text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <IconComponent className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{info.title}</h3>
                  <p className="text-sm font-medium mb-1">{info.details}</p>
                  <p className="text-xs text-muted-foreground">{info.subtext}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Contact Form */}
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h2 className="text-3xl font-bold mb-6" data-testid="form-title">
              Send Us a Message
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                  data-testid="input-name"
                />
              </div>

              <div>
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                  data-testid="input-email"
                />
              </div>

              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  data-testid="input-phone"
                />
              </div>

              <div>
                <Label htmlFor="subject">Subject *</Label>
                <Select value={formData.subject} onValueChange={(value) => setFormData({...formData, subject: value})}>
                  <SelectTrigger data-testid="select-subject">
                    <SelectValue placeholder="Select a subject" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General Inquiry</SelectItem>
                    <SelectItem value="support">Technical Support</SelectItem>
                    <SelectItem value="provider">Provider Application</SelectItem>
                    <SelectItem value="complaint">File a Complaint</SelectItem>
                    <SelectItem value="partnership">Partnership Inquiry</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="message">Message *</Label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  rows={6}
                  required
                  data-testid="textarea-message"
                />
              </div>

              <Button type="submit" className="w-full" data-testid="submit-button">
                <Send className="w-4 h-4 mr-2" />
                Send Message
              </Button>
            </form>
          </div>

          <div className="space-y-6">
            <Card data-testid="faq-card">
              <CardContent className="pt-6">
                <h3 className="text-xl font-semibold mb-4">Frequently Asked Questions</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">How do I find a provider?</h4>
                    <p className="text-sm text-muted-foreground">
                      Browse our provider directory, filter by service and location, and contact providers directly through the platform.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">How are providers verified?</h4>
                    <p className="text-sm text-muted-foreground">
                      All providers undergo background checks, credential verification, and professional license validation before approval.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">What if I have an issue with a provider?</h4>
                    <p className="text-sm text-muted-foreground">
                      Contact us immediately through this form or call our support line. We investigate all complaints thoroughly.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-primary/5" data-testid="support-card">
              <CardContent className="pt-6">
                <h3 className="text-xl font-semibold mb-4">Need Immediate Help?</h3>
                <p className="text-muted-foreground mb-4">
                  For urgent matters, please call our support line or send us an email directly.
                </p>
                <div className="space-y-3">
                  <a 
                    href="tel:+27111234567" 
                    className="flex items-center gap-3 p-3 bg-background rounded-lg hover:bg-muted/50 transition-colors"
                    data-testid="phone-link"
                  >
                    <Phone className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium">Call Us</p>
                      <p className="text-sm text-muted-foreground">+27 (0) 11 123 4567</p>
                    </div>
                  </a>
                  <a 
                    href="mailto:support@worxnet.co.za" 
                    className="flex items-center gap-3 p-3 bg-background rounded-lg hover:bg-muted/50 transition-colors"
                    data-testid="email-link"
                  >
                    <Mail className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium">Email Us</p>
                      <p className="text-sm text-muted-foreground">support@worxnet.co.za</p>
                    </div>
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
