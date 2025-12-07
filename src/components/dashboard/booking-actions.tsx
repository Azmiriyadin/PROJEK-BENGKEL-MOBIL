'use client';

import { useRouter } from 'next/navigation';
import { MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { ServiceAppointment } from '@/lib/types';
import { createSupabaseBrowserClient } from '@/lib/utils';
import { useMounted } from '@/hooks/use-mounted';

export function BookingActions({
  appointment,
}: {
  appointment: ServiceAppointment;
}) {
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();
  const { toast } = useToast();
  const isMounted = useMounted();

  const handleStatusChange = async (
    status: 'In Progress' | 'Completed' | 'Cancelled'
  ) => {
    const { error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', appointment.id);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description:
          error.message || 'There was a problem updating the status.',
      });
    } else {
      toast({
        title: 'Success!',
        description: `Appointment status updated to "${status}".`,
      });
      router.refresh();
    }
  };

  if (!isMounted) {
    return (
      <Button aria-haspopup="true" size="icon" variant="ghost" disabled>
        <MoreHorizontal className="h-4 w-4" />
        <span className="sr-only">Toggle menu</span>
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button aria-haspopup="true" size="icon" variant="ghost">
          <MoreHorizontal className="h-4 w-4" />
          <span className="sr-only">Toggle menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Change Status</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => handleStatusChange('In Progress')}
          disabled={appointment.status === 'In Progress' || appointment.status === 'Completed' || appointment.status === 'Invoiced'}
        >
          Set to "In Progress"
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleStatusChange('Completed')}
          disabled={appointment.status === 'Completed' || appointment.status === 'Invoiced'}
        >
          Set to "Completed"
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleStatusChange('Cancelled')}
          className="text-destructive"
          disabled={appointment.status === 'Cancelled' || appointment.status === 'Completed' || appointment.status === 'Invoiced'}
        >
          Cancel Appointment
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
