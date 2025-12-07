import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Wrench, Droplets, Snowflake, CircleDot } from 'lucide-react';

const featuredServices = [
  {
    icon: <Droplets className="h-10 w-10 text-primary" />,
    title: 'Ganti Oli & Servis Berkala',
    description:
      'Jaga performa mesin dengan penggantian oli dan filter secara rutin menggunakan produk berkualitas.',
  },
  {
    icon: <CircleDot className="h-10 w-10 text-primary" />,
    title: 'Servis Rem Profesional',
    description:
      'Pemeriksaan, pembersihan, dan penggantian komponen rem untuk menjamin keselamatan Anda.',
  },
  {
    icon: <Snowflake className="h-10 w-10 text-primary" />,
    title: 'Perawatan & Perbaikan AC',
    description:
      'Pastikan kabin mobil Anda tetap sejuk dan nyaman dengan layanan servis AC lengkap kami.',
  },
  {
    icon: <Wrench className="h-10 w-10 text-primary" />,
    title: 'Tune-Up & Diagnostik Mesin',
    description:
      'Kembalikan efisiensi dan deteksi potensi masalah dengan peralatan diagnostik modern.',
  },
];

export function ServicesSection() {
  return (
    <section id="services" className="w-full py-12 md:py-24 lg:py-32 bg-muted/40">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="space-y-2">
            <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">
              Layanan Unggulan Kami
            </div>
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
              Perawatan Ahli untuk Mobil Anda
            </h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              Kami menawarkan rangkaian lengkap layanan servis mobil, ditangani oleh mekanik bersertifikat untuk semua kebutuhan kendaraan Anda.
            </p>
          </div>
        </div>
        <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:max-w-none lg:grid-cols-4 mt-12">
          {featuredServices.map((service) => (
            <Card key={service.title}>
              <CardHeader className="items-center">
                {service.icon}
                <CardTitle className="mt-4 text-center">{service.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-center text-muted-foreground">
                  {service.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
