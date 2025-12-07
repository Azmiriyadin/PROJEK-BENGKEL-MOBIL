'use server';

/**
 * @fileOverview This file defines a Genkit flow for providing inventory replenishment suggestions.
 *
 * It takes into account historical data, upcoming appointments, and current stock levels
 * to suggest optimal inventory levels, minimizing stockouts and reducing excess inventory.
 *
 * @exports inventoryReplenishmentSuggestions - The main function to trigger the flow.
 * @exports InventoryReplenishmentSuggestionsInput - The input type for the inventoryReplenishmentSuggestions function.
 * @exports InventoryReplenishmentSuggestionsOutput - The output type for the inventoryReplenishmentSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema
const InventoryReplenishmentSuggestionsInputSchema = z.object({
  historicalData: z.string().describe('Historical inventory usage data in JSON format.'),
  upcomingAppointments: z.string().describe('Upcoming service appointments with required parts in JSON format.'),
  currentStockLevels: z.string().describe('Current stock levels for each part in JSON format.'),
});

export type InventoryReplenishmentSuggestionsInput = z.infer<typeof InventoryReplenishmentSuggestionsInputSchema>;

// Define the output schema
const InventoryReplenishmentSuggestionsOutputSchema = z.object({
  suggestedReplenishment: z.string().describe('Suggested inventory replenishment levels in JSON format.'),
  purchaseOrder: z.string().describe('Automatically generated purchase order in JSON format.'),
});

export type InventoryReplenishmentSuggestionsOutput = z.infer<typeof InventoryReplenishmentSuggestionsOutputSchema>;

// Define the tool to get inventory replenishment suggestions
const getInventoryReplenishmentSuggestions = ai.defineTool({
  name: 'getInventoryReplenishmentSuggestions',
  description: 'Suggests optimal inventory replenishment levels based on historical data, upcoming appointments, and current stock levels.',
  inputSchema: InventoryReplenishmentSuggestionsInputSchema,
  outputSchema: InventoryReplenishmentSuggestionsOutputSchema,
},
async (input) => {
    // This is where you would call your inventory management system or API
    // to get the suggested replenishment levels and generate a purchase order.
    // For now, we'll just return a dummy response.
    return {
      suggestedReplenishment: JSON.stringify({
        part1: 10,
        part2: 5,
        part3: 15,
      }),
      purchaseOrder: JSON.stringify({
        orderId: 'PO-2024-01',
        items: [
          {part: 'part1', quantity: 10},
          {part: 'part2', quantity: 5},
          {part: 'part3', quantity: 15},
        ],
      }),
    };
  }
);

// Define the prompt
const inventoryReplenishmentPrompt = ai.definePrompt({
  name: 'inventoryReplenishmentPrompt',
  tools: [getInventoryReplenishmentSuggestions],
  prompt: `You are an AI assistant that helps workshop managers optimize their inventory levels.
  Based on the historical data, upcoming appointments, and current stock levels, you will suggest optimal inventory replenishment levels and generate a purchase order.

  Historical Data: {{{historicalData}}}
  Upcoming Appointments: {{{upcomingAppointments}}}
  Current Stock Levels: {{{currentStockLevels}}}

  Use the getInventoryReplenishmentSuggestions tool to get the suggested replenishment levels and generate a purchase order.
  Return the suggested replenishment levels and purchase order in JSON format.
  `,
});

// Define the flow
const inventoryReplenishmentFlow = ai.defineFlow(
  {
    name: 'inventoryReplenishmentFlow',
    inputSchema: InventoryReplenishmentSuggestionsInputSchema,
    outputSchema: InventoryReplenishmentSuggestionsOutputSchema,
  },
  async input => {
    const { suggestedReplenishment, purchaseOrder } = await getInventoryReplenishmentSuggestions(input);

    return {
      suggestedReplenishment: suggestedReplenishment,
      purchaseOrder: purchaseOrder,
    };
  }
);

/**
 * Analyzes historical data, upcoming appointments, and current stock levels to suggest optimal inventory replenishment levels and generate a purchase order.
 * @param input - The input data for generating inventory replenishment suggestions.
 * @returns A promise that resolves to an object containing the suggested replenishment levels and a generated purchase order.
 */
export async function inventoryReplenishmentSuggestions(input: InventoryReplenishmentSuggestionsInput): Promise<InventoryReplenishmentSuggestionsOutput> {
  return inventoryReplenishmentFlow(input);
}
