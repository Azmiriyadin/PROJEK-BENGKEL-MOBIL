'use server';

import { Header } from '@/components/landing/header';
import { HeroSection } from '@/components/landing/hero-section';
import { ServicesSection } from '@/components/landing/services-section';
import { CtaSection } from '@/components/landing/cta-section';
import { Footer } from '@/components/landing/footer';
import { cn } from '@/lib/utils';
import type { LandingPageContent } from '@/lib/types';

// Content is now static again
const staticContent: LandingPageContent = {
  id: '1',
  hero_title: 'Precision Engineering, Peak Performance.',
  hero_subtitle: 'Selamat datang di Gaspol Garage, tempat di mana teknologi canggih bertemu dengan keahlian mekanik untuk memberikan perawatan terbaik bagi kendaraan Anda.',
  hero_image_url: 'https://images.unsplash.com/photo-1549344234-11887a4f1e5e?q=80&w=2070&auto=format&fit=crop',
  services_title: 'Crafted for Car Enthusiasts',
  services_subtitle: 'Kami tidak hanya memperbaiki mobil, kami menyempurnakannya. Setiap layanan dirancang untuk performa, daya tahan, dan kepuasan berkendara.',
  cta_title: 'Ready for a Flawless Drive?',
  cta_subtitle: 'Mobil Anda layak mendapatkan yang terbaik. Pesan jadwal servis Anda di Gaspol Garage dan rasakan perbedaannya.',
};

export default async function LandingPage() {
  const content = staticContent;

  return (
    <div className={cn(
      "flex min-h-screen flex-col bg-black text-white",
      "bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]"
    )}>
      <Header />
      <main className="flex-1">
        <HeroSection 
          title={content.hero_title}
          subtitle={content.hero_subtitle}
          imageUrl={content.hero_image_url}
        />
        <ServicesSection 
          title={content.services_title}
          subtitle={content.services_subtitle}
        />
        <CtaSection 
          title={content.cta_title}
          subtitle={content.cta_subtitle}
        />
      </main>
      <Footer />
    </div>
  );
}
