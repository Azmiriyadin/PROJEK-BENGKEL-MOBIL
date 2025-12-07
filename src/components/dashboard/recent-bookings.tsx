'use client';

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { ServiceAppointmentWithDetails } from "@/lib/types";
import { formatDistanceToNow } from 'date-fns';

export function RecentBookings({ bookings }: { bookings: ServiceAppointmentWithDetails[] }) {

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  return (
    <div className="space-y-6">
      {bookings.length === 0 && (
         <div className="text-center text-sm text-muted-foreground py-8">
            No recent bookings found.
         </div>
      )}
      {bookings.map((booking) => (
        <div className="flex items-center gap-4" key={booking.id}>
          <Avatar className="hidden h-9 w-9 sm:flex">
            {/* You can add user images here in the future */}
            {/* <AvatarImage src="/avatars/01.png" alt="Avatar" /> */}
            <AvatarFallback>{booking.customers ? getInitials(booking.customers.name) : '??'}</AvatarFallback>
          </Avatar>
          <div className="grid gap-1">
            <p className="text-sm font-medium leading-none">
              {booking.customers?.name || 'Unknown Customer'}
            </p>
            <p className="text-sm text-muted-foreground">
              {booking.service_type}
            </p>
          </div>
          <div className="ml-auto text-right">
             <Badge variant={booking.status === 'Scheduled' ? 'outline' : 'secondary'}>{booking.status}</Badge>
             <p className="text-xs text-muted-foreground mt-1">
                {formatDistanceToNow(new Date(booking.created_at), { addSuffix: true })}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
