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
      'Menjaga performa mesin optimal dengan penggantian oli rutin dan inspeksi menyeluruh.',
  },
  {
    icon: <CircleDot className="h-10 w-10 text-primary" />,
    title: 'Servis Rem Profesional',
    description:
      'Pemeriksaan dan perbaikan sistem pengereman untuk menjamin keselamatan Anda di jalan.',
  },
  {
    icon: <Snowflake className="h-10 w-10 text-primary" />,
    title: 'Perawatan AC Mobil',
    description:
      'Memastikan sistem pendingin udara Anda bekerja sempurna untuk kenyamanan berkendara.',
  },
  {
    icon: <Wrench className="h-10 w-10 text-primary" />,
    title: 'Tune-Up & Diagnostik',
    description:
      'Mengembalikan efisiensi mesin dan mendeteksi masalah dengan peralatan diagnostik canggih.',
  },
];

export function ServicesSection() {
  return (
    <section id="services" className="w-full py-12 md:py-24 lg:py-32 bg-muted/40">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="space-y-2">
            <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">
              Our Services
            </div>
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
              Expert Care for Your Car
            </h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              We offer a comprehensive range of services performed by certified
              mechanics to handle all your automotive needs.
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
