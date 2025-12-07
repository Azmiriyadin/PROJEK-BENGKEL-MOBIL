import { Header } from '@/components/landing/header';
import { HeroSection } from '@/components/landing/hero-section';
import { ServicesSection } from '@/components/landing/services-section';
import { CtaSection } from '@/components/landing/cta-section';
import { Footer } from '@/components/landing/footer';
import { generateImage } from '@/ai/flows/generate-image-flow';
import { unstable_noStore as noStore } from 'next/cache';

// AI-powered image prompt for the hero section
const HERO_IMAGE_PROMPT = "Cinematic, professional shot of a skilled car mechanic working on the engine of a modern sports car in a clean, well-lit, and stylish workshop. The focus is on the mechanic's hands and the intricate details of the engine.";


export default async function LandingPage() {
  noStore(); // Ensure this page is dynamically rendered
  
  let heroImageUrl = "https://images.unsplash.com/photo-1487754180451-c456f711a1fc?q=80&w=1770&auto=format&fit=crop";
  let heroImageAlt = "Mekanik profesional sedang melakukan servis mobil di bawah kap mesin";

  try {
    const result = await generateImage({ prompt: HERO_IMAGE_PROMPT });
    heroImageUrl = result.imageUrl;
    heroImageAlt = HERO_IMAGE_PROMPT;
  } catch (error) {
    console.error("AI image generation failed, using fallback:", error);
    // Fallback to the static image if AI generation fails
  }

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
