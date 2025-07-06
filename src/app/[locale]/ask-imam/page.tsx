'use client';

import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { askImamAction } from '@/app/ask-imam/actions';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2, MessageSquareHeart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useTranslations } from 'next-intl';

const AskImamSchema = (t: (key: string) => string) => z.object({
  question: z.string().min(10, { message: t('formMessages.questionMin') }),
  language: z.string({ required_error: t('formMessages.languageRequired') }),
});

type AskImamFormValues = z.infer<ReturnType<typeof AskImamSchema>>;

const initialState = {
  data: null,
  error: null,
};

function SubmitButton() {
    const { pending } = useFormStatus();
    const t = useTranslations('AskImamPage');

    return (
        <Button type="submit" disabled={pending} size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
            {pending ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t('submittingButton')}
                </>
            ) : (
                t('submitButton')
            )}
        </Button>
    )
}

export default function AskImamPage() {
  const t = useTranslations('AskImamPage');
  const tLang = useTranslations('Languages');
  const [state, formAction] = useActionState(askImamAction, initialState);
  const { toast } = useToast();

  const form = useForm<AskImamFormValues>({
    resolver: zodResolver(AskImamSchema(t)),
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

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-headline font-bold text-accent">{t('title')}</h1>
          <p className="mt-4 text-lg text-foreground/80">
            {t('description')}
          </p>
        </div>

        <Card className="bg-card">
          <Form {...form}>
            <form action={formAction} onSubmit={form.handleSubmit(() => form.trigger())}>
              <CardHeader>
                <CardTitle className="font-headline text-2xl text-accent">{t('cardTitle')}</CardTitle>
                <CardDescription>
                  {t('cardDescription')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="question"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('questionLabel')}</FormLabel>
                      <FormControl>
                        <Textarea placeholder={t('questionPlaceholder')} {...field} rows={6} />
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
                      <FormLabel>{t('languageLabel')}</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t('languagePlaceholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="English">{tLang('en')}</SelectItem>
                          <SelectItem value="Amharic">{tLang('am')}</SelectItem>
                          <SelectItem value="Afaan Oromoo">{tLang('om')}</SelectItem>
                          <SelectItem value="Somali">{tLang('so')}</SelectItem>
                          <SelectItem value="Arabic">{tLang('ar')}</SelectItem>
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
              <CardTitle className="font-headline text-2xl text-accent">{t('answerCardTitle')}</CardTitle>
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
