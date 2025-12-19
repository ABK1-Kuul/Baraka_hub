import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Image from "next/image";
import { messages } from '@/messages';

const t = messages.ArchivePage;

const archiveItemKeys = [
  'AnwarMosqueArchives', 'HarariWeddingAttire', 'SomaliElderInterview', 
  'StudentUnionNewsletter', 'AncientQuranicManuscript', 'AfarCommunityGathering'
];

export default function ArchivePage() {
  const archiveItems = archiveItemKeys.map(key => ({
    key: key,
    ...t.items[key as keyof typeof t.items],
    image: "https://placehold.co/600x400.png",
  }));

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-accent">{t.title}</h1>
        <p className="mt-4 text-lg text-foreground/80 max-w-2xl mx-auto">
          {t.description}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {archiveItems.map((item) => (
          <Card key={item.key} className="overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1 bg-card">
            <CardHeader className="p-0">
              <div className="relative h-56 w-full">
                <Image 
                  src={item.image} 
                  alt={item.title} 
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover"
                />
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <CardDescription className="text-primary font-semibold mb-2">{item.category}</CardDescription>
              <CardTitle className="font-bold text-2xl text-accent mb-2">{item.title}</CardTitle>
              <p className="text-foreground/70">{item.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

