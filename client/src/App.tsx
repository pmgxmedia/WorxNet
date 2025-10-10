import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import WhatsAppChat from "@/components/whatsapp-chat";
import Home from "@/pages/home";
import Providers from "@/pages/providers";
import ProviderDetail from "@/pages/provider-detail";
import Dashboard from "@/pages/dashboard";
import Join from "@/pages/join";
import Admin from "@/pages/admin";
import About from "@/pages/about";
import HowItWorks from "@/pages/how-it-works";
import Verification from "@/pages/verification";
import Safety from "@/pages/safety";
import Contact from "@/pages/contact";
import VerificationRequirements from "@/pages/verification-requirements";
import Support from "@/pages/support";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/providers" component={Providers} />
      <Route path="/provider/:id" component={ProviderDetail} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/join" component={Join} />
      <Route path="/admin" component={Admin} />
      <Route path="/about" component={About} />
      <Route path="/how-it-works" component={HowItWorks} />
      <Route path="/verification" component={Verification} />
      <Route path="/safety" component={Safety} />
      <Route path="/contact" component={Contact} />
      <Route path="/verification-requirements" component={VerificationRequirements} />
      <Route path="/support" component={Support} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
        <WhatsAppChat />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
