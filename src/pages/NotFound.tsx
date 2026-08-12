import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Home, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center px-4 text-center text-foreground"
      style={{ background: "var(--gradient-hero)" }}
    >
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(hsl(var(--primary)/0.10)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      <p className="font-display text-7xl font-bold tracking-tight text-primary sm:text-8xl">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">
        This page drifted off the shelf
      </h1>
      <p className="mt-2 max-w-md text-balance text-muted-foreground">
        The page you're looking for doesn't exist or may have been moved.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link to="/">
          <Button className="w-full sm:w-auto">
            <Home className="h-4 w-4" />
            Back to home
          </Button>
        </Link>
        <Link to="/discover">
          <Button variant="outline" className="w-full border-border bg-card/40 backdrop-blur sm:w-auto">
            <Compass className="h-4 w-4" />
            Discover titles
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
