'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Bot, PackagePlus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { addDummyInventory } from '@/app/actions/inventory-actions';

export function AddDummyInventoryButton() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleClick = async () => {
    setIsLoading(true);
    const result = await addDummyInventory();
    setIsLoading(false);

    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Failed to add data',
        description: result.error,
      });
    } else {
      toast({
        title: result.count === 0 ? 'Up to Date' : 'Success!',
        description: result.message,
      });
    }
  };

  return (
    <Button onClick={handleClick} disabled={isLoading} variant="outline">
      <PackagePlus className="mr-2 h-4 w-4" />
      {isLoading ? 'Analyzing & Adding...' : 'Add Dummy Inventory'}
    </Button>
  );
}
