import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { PlayCircle, Mic } from "lucide-react";
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';

const mediaItemKeys = ['SermonPatience', 'InterviewHistorian', 'OralHistoryGrandmother', 'QuranRecitation'];

export default async function MultimediaPage({params: {locale}}: {params: {locale: string}}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('MultimediaPage');
  
  const mediaItems = mediaItemKeys.map(key => ({
    key: key,
    title: t(`items.${key}.title`),
    description: t(`items.${key}.description`),
    type: t(`items.${key}.type`),
    image: "https://placehold.co/600x400.png",
    aiHint: t(`items.${key}.aiHint`),
  }));

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-accent">{t('title')}</h1>
        <p className="mt-4 text-lg text-foreground/80 max-w-2xl mx-auto">
          {t('description')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {mediaItems.map((item) => (
          <Card key={item.key} className="overflow-hidden group transition-all duration-300 ease-in-out hover:shadow-xl bg-card">
            <CardHeader className="p-0 relative">
              <div className="relative h-64 w-full">
                <Image src={item.image} alt={item.title} layout="fill" objectFit="cover" data-ai-hint={item.aiHint} />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.type.includes("Video") ? <PlayCircle className="w-16 h-16 text-white" /> : <Mic className="w-16 h-16 text-white" />}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <CardDescription className="text-primary font-semibold mb-2">{item.type}</CardDescription>
              <CardTitle className="font-headline text-2xl text-accent mb-2">{item.title}</CardTitle>
              <p className="text-foreground/70 mb-4">{item.description}</p>
              <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
                {item.type.includes("Video") ? t('watchNow') : t('listenNow')}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
