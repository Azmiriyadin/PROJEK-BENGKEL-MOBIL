'use server';

import { Header } from '@/components/landing/header';
import { HeroSection } from '@/components/landing/hero-section';
import { ServicesSection } from '@/components/landing/services-section';
import { CtaSection } from '@/components/landing/cta-section';
import { Footer } from '@/components/landing/footer';

export default async function LandingPage() {
  const heroImageUrl = "https://images.unsplash.com/photo-1517524206127-48bbd363f357?q=80&w=1770&auto=format&fit=crop";
  const heroImageAlt = "Mobil klasik di dalam garasi profesional";

  return (
    <div className="flex min-h-screen flex-col bg-background">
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
