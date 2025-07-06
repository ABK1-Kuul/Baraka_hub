import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Image from "next/image";
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';

const archiveItemKeys = [
    'AnwarMosqueArchives', 'HarariWeddingAttire', 'SomaliElderInterview', 'StudentUnionNewsletter', 'AncientQuranicManuscript', 'AfarCommunityGathering'
];

export default async function ArchivePage({params: {locale}}: {params: {locale: string}}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('ArchivePage');
  
  const archiveItems = archiveItemKeys.map(key => ({
    key: key,
    title: t(`items.${key}.title`),
    description: t(`items.${key}.description`),
    category: t(`items.${key}.category`),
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {archiveItems.map((item) => (
          <Card key={item.key} className="overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1 bg-card">
            <CardHeader className="p-0">
              <div className="relative h-56 w-full">
                <Image src={item.image} alt={item.title} layout="fill" objectFit="cover" data-ai-hint={item.aiHint}/>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <CardDescription className="text-primary font-semibold mb-2">{item.category}</CardDescription>
              <CardTitle className="font-headline text-2xl text-accent mb-2">{item.title}</CardTitle>
              <p className="text-foreground/70">{item.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
