'use client';

import { PageHeader } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Mail, Phone } from "lucide-react";
import { useMounted } from "@/hooks/use-mounted";
import { Skeleton } from "@/components/ui/skeleton";

export default function HelpPage() {
  const isMounted = useMounted();

  return (
    <>
      <PageHeader
        title="Help & Support"
        description="Find answers to your questions and get in touch with us."
      />
      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Frequently Asked Questions (FAQ)</CardTitle>
            </CardHeader>
            <CardContent>
              {isMounted ? (
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="item-1">
                    <AccordionTrigger>
                      Bagaimana cara membuat booking baru?
                    </AccordionTrigger>
                    <AccordionContent>
                      Untuk membuat booking baru, pergi ke menu "Bookings", lalu
                      klik tombol "New Booking". Isi semua informasi yang
                      diperlukan seperti pelanggan, kendaraan, jenis servis, dan
                      jadwal, lalu klik "Create Booking".
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="item-2">
                    <AccordionTrigger>
                      Bagaimana cara menghasilkan invoice?
                    </AccordionTrigger>
                    <AccordionContent>
                      Invoice hanya bisa dibuat untuk servis yang statusnya sudah
                      "Completed". Pergi ke menu "Invoices", temukan servis yang
                      selesai, lalu klik "Generate Invoice". Anda bisa menambahkan
                      item atau jasa tambahan sebelum menyimpannya sebagai
                      gambar.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="item-3">
                    <AccordionTrigger>
                      Bisakah saya mengedit data pelanggan?
                    </AccordionTrigger>
                    <AccordionContent>
                      Tentu. Pergi ke menu "Customers", temukan pelanggan yang ingin
                      Anda edit, klik menu tiga titik di sebelah kanan, lalu pilih
                      "Edit". Setelah mengubah data, klik "Save Changes".
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="item-4">
                    <AccordionTrigger>
                      Apa fungsi tombol "Reset All Transaction Data"?
                    </AccordionTrigger>
                    <AccordionContent>
                      Tombol ini berada di menu "Settings" dan berfungsi untuk
                      menghapus semua data transaksi (bookings dan invoices) dari
                      database. Gunakan dengan hati-hati, karena tindakan ini
                      tidak bisa dibatalkan. Ini berguna untuk membersihkan data
                      percobaan sebelum aplikasi digunakan secara nyata.
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              ) : (
                <div className="space-y-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Contact Support</CardTitle>
              <CardDescription>
                Still have questions? We&apos;re here to help.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Mail className="h-6 w-6 text-muted-foreground" />
                <div>
                  <h3 className="font-semibold">Email</h3>
                  <a
                    href="mailto:support@gaspolgarage.com"
                    className="text-sm text-primary hover:underline"
                  >
                    support@gaspolgarage.com
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Phone className="h-6 w-6 text-muted-foreground" />
                <div>
                  <h3 className="font-semibold">Phone</h3>
                  <p className="text-sm text-muted-foreground">(123) 456-7890</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
