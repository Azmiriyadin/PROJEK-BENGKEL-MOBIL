import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';

type HeroSectionProps = {
  imageUrl: string;
  imageAlt: string;
};

export function HeroSection({ imageUrl, imageAlt }: HeroSectionProps) {
  return (
    <section className="relative w-full h-[70vh] min-h-[500px] flex items-center justify-center text-center text-white">
      <div className="absolute inset-0 bg-black/60 z-10" />
      <Image
        src={imageUrl}
        alt={imageAlt}
        fill
        className="object-cover"
        priority
      />
      <div className="relative z-20 container px-4 md:px-6">
        <div className="max-w-3xl mx-auto space-y-4">
          <h1 className="text-4xl font-headline tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
            Solusi Servis Mobil Tepercaya Anda
          </h1>
          <p className="max-w-[700px] mx-auto text-lg text-gray-200 md:text-xl">
            Dari perawatan berkala hingga perbaikan kompleks, Gaspol Garage memberikan layanan ahli untuk memastikan kendaraan Anda selalu dalam kondisi prima.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg">
              <Link href="/dashboard/bookings">Jadwalkan Servis Sekarang</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="#services">Lihat Semua Layanan</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
