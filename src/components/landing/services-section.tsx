import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { Wrench, Droplets, Snowflake, CircleDot } from 'lucide-react';

const featuredServices = [
  {
    icon: <Droplets className="h-10 w-10 text-blue-400" />,
    title: 'Ultimate Oil Service',
    description:
      'Penggantian oli presisi menggunakan fluida sintetik penuh dan filter performa tinggi.',
  },
  {
    icon: <CircleDot className="h-10 w-10 text-red-400" />,
    title: 'Pro-Braking System',
    description:
      'Kalibrasi dan penggantian sistem rem dengan komponen keramik untuk daya henti maksimal.',
  },
  {
    icon: <Snowflake className="h-10 w-10 text-cyan-400" />,
    title: 'Climate Control Overhaul',
    description:
      'Layanan servis AC lengkap dengan teknologi flushing untuk performa pendinginan superior.',
  },
  {
    icon: <Wrench className="h-10 w-10 text-green-400" />,
    title: 'ECU & Engine Tuning',
    description:
      'Diagnostik ECU dan tune-up mesin untuk membuka potensi penuh kendaraan Anda.',
  },
];

export function ServicesSection() {
  return (
    <section id="services" className="w-full py-12 md:py-24 lg:py-32">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="space-y-2">
            <div className="inline-block rounded-lg bg-gray-800 px-3 py-1 text-sm text-gray-300">
              Layanan Unggulan
            </div>
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
              Crafted for Car Enthusiasts
            </h2>
            <p className="max-w-[900px] text-gray-400 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              Kami tidak hanya memperbaiki mobil, kami menyempurnakannya. Setiap layanan dirancang untuk performa, daya tahan, dan kepuasan berkendara.
            </p>
          </div>
        </div>
        <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:max-w-none lg:grid-cols-4 mt-12">
          {featuredServices.map((service) => (
            <div key={service.title} className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-red-500 via-blue-500 to-green-500 rounded-lg blur opacity-0 group-hover:opacity-75 transition duration-500 animate-rgb-background-flow"></div>
              <Card className="relative bg-gray-900/80 backdrop-blur-sm border-gray-700 h-full flex flex-col">
                <CardContent className="flex flex-col items-center text-center p-8 flex-grow">
                  <div className="mb-4">{service.icon}</div>
                  <h3 className="text-xl font-bold font-headline mb-2">{service.title}</h3>
                  <p className="text-sm text-gray-400">
                    {service.description}
                  </p>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
