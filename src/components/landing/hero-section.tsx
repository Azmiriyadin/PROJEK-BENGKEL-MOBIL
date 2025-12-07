import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';

type HeroSectionProps = {
  imageUrl: string;
  imageAlt: string;
};

export function HeroSection({ imageUrl, imageAlt }: HeroSectionProps) {
  return (
    <section className="relative w-full py-20 md:py-32 flex items-center justify-center text-center">
      <div className="container px-4 md:px-6 relative z-10">
        <div className="max-w-4xl mx-auto space-y-6">
          <h1 className="text-4xl font-headline tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-red-500 via-blue-500 to-green-500">
            Precision Engineering, Peak Performance.
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-gray-300 md:text-xl">
            Selamat datang di Gaspol Garage, tempat di mana teknologi canggih bertemu dengan keahlian mekanik untuk memberikan perawatan terbaik bagi kendaraan Anda.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-white text-black hover:bg-gray-200">
              <Link href="/dashboard/bookings">Jadwalkan Servis Premium</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-transparent text-white border-white hover:bg-white hover:text-black">
              <Link href="#services">Jelajahi Layanan Kami</Link>
            </Button>
          </div>
        </div>
        <div className="relative mt-16 max-w-5xl mx-auto p-1 rounded-2xl bg-gradient-to-r from-red-500 via-blue-500 to-green-500 animate-rgb-background-flow">
            <div className="bg-black rounded-xl">
                <Image
                    src={imageUrl}
                    alt={imageAlt}
                    width={1200}
                    height={675}
                    className="rounded-lg object-cover"
                    priority
                />
            </div>
        </div>
      </div>
    </section>
  );
}
