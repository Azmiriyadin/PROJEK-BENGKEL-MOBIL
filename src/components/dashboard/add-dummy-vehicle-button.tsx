'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Car, Bot } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { addDummyVehicles } from '@/app/actions/customer-actions';

export function AddDummyVehicleButton() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleClick = async () => {
    setIsLoading(true);
    const result = await addDummyVehicles();
    setIsLoading(false);

    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Failed to add vehicles',
        description: result.error,
      });
    } else {
      toast({
        title: 'Success!',
        description: `${result.count} dummy vehicles have been added. The page will now refresh.`,
      });
    }
  };

  return (
    <Button onClick={handleClick} disabled={isLoading} variant="outline">
      <Bot className="mr-2 h-4 w-4" />
      {isLoading ? 'Adding...' : 'Add 10 Dummy Vehicles'}
    </Button>
  );
}
