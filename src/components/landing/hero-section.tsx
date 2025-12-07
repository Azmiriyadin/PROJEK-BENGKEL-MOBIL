import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';

export function HeroSection() {
  return (
    <section className="relative w-full h-[70vh] min-h-[500px] flex items-center justify-center text-center text-white">
      <div className="absolute inset-0 bg-black/60 z-10" />
      <Image
        src="https://picsum.photos/seed/car-repair/1800/1200"
        alt="Mechanic working on a car"
        fill
        className="object-cover"
        data-ai-hint="car repair"
        priority
      />
      <div className="relative z-20 container px-4 md:px-6">
        <div className="max-w-3xl mx-auto space-y-4">
          <h1 className="text-4xl font-headline tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
            Your Trusted Partner in Car Care
          </h1>
          <p className="max-w-[700px] mx-auto text-lg text-gray-200 md:text-xl">
            From routine maintenance to complex repairs, Gaspol Garage provides
            top-quality service to keep your vehicle running smoothly.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg">
              <Link href="/dashboard/bookings">Book an Appointment</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="#services">Explore Services</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
