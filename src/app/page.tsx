import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Brain, LineChart, Bell, Target, BarChart3, Zap, Check,
} from "lucide-react";

const features = [
  { icon: Brain, title: "AI Insights", desc: "Gemini analyzes sales, expenses, and customers to surface risks and opportunities." },
  { icon: LineChart, title: "Forecasting", desc: "6-month revenue projections with confidence scores." },
  { icon: Target, title: "Decision Engine", desc: "Prioritized actions with impact estimates for MSME owners." },
  { icon: Bell, title: "Smart Alerts", desc: "Anomaly detection for revenue dips, expense spikes, and churn." },
  { icon: BarChart3, title: "Benchmarking", desc: "Compare your metrics against industry averages." },
  { icon: Zap, title: "Simulations", desc: "What-if scenarios for pricing, marketing, and operations." },
];

const plans = [
  {
    name: "Starter",
    price: "₹0",
    period: "forever",
    features: ["Up to 100 sales/mo", "Basic dashboard", "5 AI insights/mo"],
    cta: "Get Started",
    highlight: false,
  },
  {
    name: "Growth",
    price: "₹1,999",
    period: "/month",
    features: ["Unlimited records", "Full AI suite", "Forecasting & alerts", "Priority support"],
    cta: "Start Free Trial",
    highlight: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    features: ["Multi-location", "API access", "Dedicated success manager"],
    cta: "Contact Sales",
    highlight: false,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b border-card-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="text-xl font-bold neon-text">BizPulse AI</Link>
          <nav className="hidden items-center gap-6 md:flex">
            <a href="#features" className="text-sm text-muted hover:text-foreground">Features</a>
            <a href="#pricing" className="text-sm text-muted hover:text-foreground">Pricing</a>
          </nav>
          <div className="flex gap-2">
            <Link href="/login"><Button variant="ghost">Log in</Button></Link>
            <Link href="/register"><Button variant="gradient">Sign up</Button></Link>
          </div>
        </div>
      </header>

      <section className="auth-bg px-6 py-24 text-center">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 text-sm font-medium text-primary">AI-Powered MSME Intelligence</p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Grow your business with <span className="neon-text">BizPulse AI</span>
          </h1>
          <p className="mt-6 text-lg text-muted">
            Unified dashboard for sales, expenses, CRM, forecasting, and Gemini-powered insights — built for Indian MSMEs.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link href="/register"><Button size="lg" variant="gradient">Start Free →</Button></Link>
            <Link href="/login"><Button size="lg" variant="outline">View Demo</Button></Link>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold">Everything you need to scale</h2>
        <p className="mt-2 text-center text-muted">From data entry to AI decisions in one platform</p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass-card p-6">
              <Icon className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold">Simple pricing</h2>
        <p className="mt-2 text-center text-muted">Start free, upgrade when you grow</p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`glass-card p-6 ${plan.highlight ? "ring-2 ring-primary" : ""}`}
            >
              {plan.highlight && (
                <span className="mb-4 inline-block rounded-full neon-gradient px-3 py-1 text-xs text-white">Popular</span>
              )}
              <h3 className="text-xl font-bold">{plan.name}</h3>
              <p className="mt-2">
                <span className="text-3xl font-bold">{plan.price}</span>
                <span className="text-muted">{plan.period}</span>
              </p>
              <ul className="mt-6 space-y-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="mt-6 block">
                <Button variant={plan.highlight ? "gradient" : "outline"} className="w-full">
                  {plan.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="neon-gradient mx-6 mb-20 rounded-2xl p-12 text-center text-white">
        <h2 className="text-3xl font-bold">Ready to pulse your business?</h2>
        <p className="mt-2 opacity-90">Join MSMEs using AI to make smarter decisions every day.</p>
        <Link href="/register" className="mt-6 inline-block">
          <Button size="lg" variant="secondary" className="bg-white text-primary hover:bg-white/90">
            Create Free Account
          </Button>
        </Link>
      </section>

      <footer className="border-t border-card-border py-8 text-center text-sm text-muted">
        © {new Date().getFullYear()} BizPulse AI. Built for hackathon demo.
      </footer>
    </div>
  );
}
