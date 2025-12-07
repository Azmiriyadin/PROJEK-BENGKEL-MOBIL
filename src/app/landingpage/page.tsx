'use server';

import { Header } from '@/components/landing/header';
import { HeroSection } from '@/components/landing/hero-section';
import { ServicesSection } from '@/components/landing/services-section';
import { CtaSection } from '@/components/landing/cta-section';
import { Footer } from '@/components/landing/footer';
import { cn } from '@/lib/utils';


export default async function LandingPage() {
  const heroImageUrl = "https://images.unsplash.com/photo-1614200179396-2bdb74eb9874?q=80&w=1932&auto=format&fit=crop";
  const heroImageAlt = "Mobil sport modern di dalam garasi yang canggih dengan pencahayaan dramatis";

  return (
    <div className={cn(
      "flex min-h-screen flex-col bg-black text-white",
      "bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]"
    )}>
      <Header />
      <main className="flex-1">
        <HeroSection imageUrl={heroImageUrl} imageAlt={heroImageAlt} />
        <ServicesSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
