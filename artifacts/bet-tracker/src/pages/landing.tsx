import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { BarChart3, TrendingUp, Shield, Globe } from "lucide-react";

export default function Landing() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b px-6 py-4 flex items-center justify-between">
        <span className="text-xl font-bold tracking-tight">Bet Tracker Pro</span>
        <div className="flex gap-3">
          <Button variant="ghost" asChild>
            <Link href="/sign-in">Sign In</Link>
          </Button>
          <Button asChild>
            <Link href="/sign-up">Get Started</Link>
          </Button>
        </div>
      </header>

      <main className="flex-1">
        <section className="flex flex-col items-center justify-center px-6 py-24 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
            Track every bet.
            <br />
            <span className="text-primary">Master your edge.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            A professional betting tracker with system betting support, analytics dashboards,
            team autocomplete across 144 leagues, and per-user data privacy.
          </p>
          <div className="mt-10 flex gap-4">
            <Button size="lg" asChild>
              <Link href="/sign-up">Create Free Account</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/sign-in">Sign In</Link>
            </Button>
          </div>
        </section>

        <section className="border-t px-6 py-16">
          <div className="mx-auto max-w-5xl grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <BarChart3 className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold">Analytics Dashboards</h3>
              <p className="text-sm text-muted-foreground">
                ROI, yield, hit rate by league and market. Monthly profit trends.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold">System Betting</h3>
              <p className="text-sm text-muted-foreground">
                Full combinatorial k/n system support. Doubles, trebles, Lucky 15 and beyond.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Globe className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold">144 Leagues</h3>
              <p className="text-sm text-muted-foreground">
                Team autocomplete powered by live data across leagues worldwide.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold">Private &amp; Secure</h3>
              <p className="text-sm text-muted-foreground">
                Your bets are private to your account. No one else sees your data.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t px-6 py-6 text-center text-sm text-muted-foreground">
        Bet Tracker Pro — personal use
      </footer>
    </div>
  );
}
