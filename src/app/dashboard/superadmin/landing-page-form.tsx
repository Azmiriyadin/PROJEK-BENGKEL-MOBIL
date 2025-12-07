'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { updateLandingPageContent } from "@/app/actions/landingpage-actions";
import type { LandingPageContent } from "@/lib/types";

const formSchema = z.object({
  hero_title: z.string().min(5, { message: "Title is too short." }),
  hero_subtitle: z.string().min(10, { message: "Subtitle is too short." }),
  hero_image_url: z.string().url({ message: "Please enter a valid URL." }),
  services_title: z.string().min(5, { message: "Title is too short." }),
  services_subtitle: z.string().min(10, { message: "Subtitle is too short." }),
  cta_title: z.string().min(5, { message: "Title is too short." }),
  cta_subtitle: z.string().min(10, { message: "Subtitle is too short." }),
});

type LandingPageFormProps = {
    content: LandingPageContent | null;
}

export function LandingPageForm({ content }: LandingPageFormProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hero_title: content?.hero_title || '',
      hero_subtitle: content?.hero_subtitle || '',
      hero_image_url: content?.hero_image_url || '',
      services_title: content?.services_title || '',
      services_subtitle: content?.services_subtitle || '',
      cta_title: content?.cta_title || '',
      cta_subtitle: content?.cta_subtitle || '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const result = await updateLandingPageContent(values);
    if (result.error) {
        toast({
            variant: "destructive",
            title: "Update Failed",
            description: result.error,
        });
    } else {
        toast({
            title: "Success!",
            description: "Landing page content has been updated.",
        });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <fieldset className="space-y-4 p-4 border rounded-lg">
            <legend className="text-lg font-medium text-primary px-2">Hero Section</legend>
            <FormField
              control={form.control}
              name="hero_title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="hero_subtitle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subtitle</FormLabel>
                  <FormControl>
                    <Textarea {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="hero_image_url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Image URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://images.unsplash.com/..." {...field} />
                  </FormControl>
                   <FormDescription>
                    URL for the main image on the landing page.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
        </fieldset>

        <fieldset className="space-y-4 p-4 border rounded-lg">
            <legend className="text-lg font-medium text-primary px-2">Services Section</legend>
            <FormField
              control={form.control}
              name="services_title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="services_subtitle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subtitle</FormLabel>
                  <FormControl>
                    <Textarea {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
        </fieldset>

        <fieldset className="space-y-4 p-4 border rounded-lg">
            <legend className="text-lg font-medium text-primary px-2">Call-to-Action Section</legend>
            <FormField
              control={form.control}
              name="cta_title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="cta_subtitle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subtitle</FormLabel>
                  <FormControl>
                    <Textarea {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
        </fieldset>
        
        <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Saving..." : "Save Content"}
        </Button>
      </form>
    </Form>
  );
}
