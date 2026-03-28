import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuthStore } from "@/lib/store";

import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import Cases from "@/pages/Cases";
import CaseDetail from "@/pages/CaseDetail";
import Inheritance from "@/pages/Inheritance";
import Contracts from "@/pages/Contracts";
import LegalLibrary from "@/pages/LegalLibrary";
import AiAssistant from "@/pages/AiAssistant";
import Training from "@/pages/Training";
import Directory from "@/pages/Directory";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Protected Route Wrapper
const ProtectedRoute = ({ component: Component }: { component: any }) => {
  const { token } = useAuthStore();
  if (!token) {
    return <Redirect to="/login" />;
  }
  return <Component />;
};

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <Redirect to="/dashboard" />} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard" component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path="/cases" component={() => <ProtectedRoute component={Cases} />} />
      <Route path="/cases/:id" component={() => <ProtectedRoute component={CaseDetail} />} />
      <Route path="/inheritance" component={() => <ProtectedRoute component={Inheritance} />} />
      <Route path="/contracts" component={() => <ProtectedRoute component={Contracts} />} />
      <Route path="/laws" component={() => <ProtectedRoute component={LegalLibrary} />} />
      <Route path="/ai" component={() => <ProtectedRoute component={AiAssistant} />} />
      <Route path="/training" component={() => <ProtectedRoute component={Training} />} />
      <Route path="/directory" component={Directory} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
