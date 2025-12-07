'use server';
/**
 * @fileOverview A Genkit flow for generating images using a text prompt.
 *
 * This file defines a flow that takes a text description and uses an AI model
 * to generate a corresponding image. The image is returned as a data URI.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema for the image generation flow
const GenerateImageInputSchema = z.object({
  prompt: z.string().describe('The text prompt to generate an image from.'),
});
export type GenerateImageInput = z.infer<typeof GenerateImageInputSchema>;

// Define the output schema for the image generation flow
const GenerateImageOutputSchema = z.object({
  imageUrl: z.string().describe('The data URI of the generated image.'),
});
export type GenerateImageOutput = z.infer<typeof GenerateImageOutputSchema>;

/**
 * A flow that generates an image based on a provided text prompt.
 * @param {GenerateImageInput} input - The input object containing the prompt.
 * @returns {Promise<GenerateImageOutput>} A promise that resolves to an object containing the image data URI.
 */
export async function generateImage(input: GenerateImageInput): Promise<GenerateImageOutput> {
  return generateImageFlow(input);
}

// Define the Genkit flow
const generateImageFlow = ai.defineFlow(
  {
    name: 'generateImageFlow',
    inputSchema: GenerateImageInputSchema,
    outputSchema: GenerateImageOutputSchema,
  },
  async (input) => {
    const { media } = await ai.generate({
        model: 'googleai/imagen-4.0-fast-generate-001',
        prompt: input.prompt,
    });

    const imageUrl = media?.url;
    if (!imageUrl) {
        throw new Error("Image generation failed to produce a result.");
    }
    
    return { imageUrl };
  }
);
