'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Bot } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { addDummyCustomers } from '@/app/actions/customer-actions';

export function AddDummyDataButton() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleClick = async () => {
    setIsLoading(true);
    const result = await addDummyCustomers();
    setIsLoading(false);

    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Failed to add data',
        description: result.error,
      });
    } else {
      toast({
        title: 'Success!',
        description: `${result.count} dummy customers have been added. The page will now refresh.`,
      });
    }
  };

  return (
    <Button onClick={handleClick} disabled={isLoading} variant="outline">
      <Bot className="mr-2 h-4 w-4" />
      {isLoading ? 'Adding...' : 'Add 4 Dummy Data'}
    </Button>
  );
}
