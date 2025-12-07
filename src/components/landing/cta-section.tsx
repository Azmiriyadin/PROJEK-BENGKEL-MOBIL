import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function CtaSection() {
  return (
    <section className="w-full py-12 md:py-24 lg:py-32">
      <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
        <div className="space-y-3">
          <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight font-headline">
            Ready for a Flawless Drive?
          </h2>
          <p className="mx-auto max-w-[600px] text-gray-400 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
            Mobil Anda layak mendapatkan yang terbaik. Pesan jadwal servis Anda di Gaspol Garage dan rasakan perbedaannya.
          </p>
        </div>
        <div className="mx-auto w-full max-w-sm space-y-2">
           <Button asChild size="lg" className="w-full text-lg p-7 font-bold text-white bg-gradient-to-r from-red-500 via-blue-500 to-green-500 animate-rgb-background-flow hover:opacity-90 transition-opacity">
            <Link href="/dashboard/bookings">BOOK YOUR SERVICE NOW</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
