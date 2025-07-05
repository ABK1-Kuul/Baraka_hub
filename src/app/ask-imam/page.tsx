'use client';

import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { askImamAction } from './actions';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2, MessageSquareHeart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const AskImamSchema = z.object({
  question: z.string().min(10, { message: 'Question must be at least 10 characters long.' }),
  language: z.string({ required_error: 'Please select a language.' }),
});

type AskImamFormValues = z.infer<typeof AskImamSchema>;

const initialState = {
  data: null,
  error: null,
};

export default function AskImamPage() {
  const [state, formAction] = useActionState(askImamAction, initialState);
  const { toast } = useToast();

  const form = useForm<AskImamFormValues>({
    resolver: zodResolver(AskImamSchema),
    defaultValues: {
      question: '',
      language: undefined,
    },
  });

  useEffect(() => {
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: state.error,
      });
    }
    if (state.data) {
      form.reset();
    }
  }, [state, form, toast]);

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    const isValid = await form.trigger();
    if (!isValid) {
      event.preventDefault();
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-headline font-bold text-accent">Ask the Imam</h1>
          <p className="mt-4 text-lg text-foreground/80">
            Pose your religious questions and receive thoughtful answers from our AI-powered tool.
          </p>
        </div>

        <Card className="bg-card">
          <Form {...form}>
            <form action={formAction} onSubmit={handleFormSubmit}>
              <CardHeader>
                <CardTitle className="font-headline text-2xl text-accent">Your Question</CardTitle>
                <CardDescription>
                  Please be clear and concise. Your question will be handled with confidentiality.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="question"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Question</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Type your question here..." {...field} rows={6} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="language"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Language of Question</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a language" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="English">English</SelectItem>
                          <SelectItem value="Amharic">Amharic</SelectItem>
                          <SelectItem value="Afaan Oromoo">Afaan Oromoo</SelectItem>
                          <SelectItem value="Somali">Somali</SelectItem>
                          <SelectItem value="Arabic">Arabic</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <SubmitButton />
              </CardFooter>
            </form>
          </Form>
        </Card>

        {state.data && (
          <Card className="mt-8 bg-primary/5">
            <CardHeader className="flex flex-row items-center gap-4">
               <MessageSquareHeart className="w-8 h-8 text-primary"/>
              <CardTitle className="font-headline text-2xl text-accent">Answer from the Imam</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-lg max-w-none text-foreground/90 whitespace-pre-wrap font-body">
                {state.data.answer}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

// A new component to use the useFormStatus hook
function SubmitButton() {
    const { pending } = useFormStatus();

    return (
        <Button type="submit" disabled={pending} size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
            {pending ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                </>
            ) : (
                'Submit Question'
            )}
        </Button>
    )
}
