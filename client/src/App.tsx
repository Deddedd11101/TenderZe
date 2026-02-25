import { Switch, Route, Link, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Board from "./pages/Board";
import Integrators from "./pages/Integrators";
import logoPng from "@assets/logo_1771973110765.png";
import { clsx } from "clsx";

function Navigation() {
  const [location] = useLocation();

  return (
    <nav className="flex items-center gap-8">
      <Link href="/">
        <a className={clsx(
          "text-lg font-medium transition-colors hover:text-primary",
          location === "/" ? "text-primary" : "text-white/60"
        )}>
          Тендеры
        </a>
      </Link>
      <Link href="/integrators">
        <a className={clsx(
          "text-lg font-medium transition-colors hover:text-primary",
          location === "/integrators" ? "text-primary" : "text-white/60"
        )}>
          Интеграторы
        </a>
      </Link>
    </nav>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-screen w-full bg-background overflow-hidden relative">
      <div className="absolute top-0 left-[20%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] opacity-30 pointer-events-none" />
      
      <header className="flex items-center justify-between px-8 py-5 border-b border-white/5 bg-background/50 backdrop-blur-md relative z-20 shrink-0">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <img src={logoPng} alt="Logo" className="w-10 h-10 object-contain" />
            <h1 className="text-2xl font-display font-bold text-white">
              Tender Board
            </h1>
          </div>
          <Navigation />
        </div>
      </header>

      <main className="flex-1 overflow-auto relative z-10">
        {children}
      </main>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/">
        <Layout>
          <Board />
        </Layout>
      </Route>
      <Route path="/integrators">
        <Layout>
          <Integrators />
        </Layout>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
