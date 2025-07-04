import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from 'next/link';

const educationTopics = [
  {
    title: "Quran Tafsir Series",
    description: "In-depth commentary and interpretation of the Holy Quran, from beginner to advanced levels.",
    category: "Quran",
  },
  {
    title: "Fiqh & Madhahib",
    description: "Explore local interpretations of Islamic jurisprudence across different schools of thought.",
    category: "Fiqh",
  },
  {
    title: "Hadith Studies",
    description: "A collection of prophetic traditions with explanations and context.",
    category: "Hadith",
  },
  {
    title: "Friday Khutbahs",
    description: "Access written and audio versions of weekly sermons in multiple languages.",
    category: "Sermons",
  },
  {
    title: "Islamic Etiquette",
    description: "Localized guides on manners and conduct in daily life according to Islamic principles.",
    category: "Lifestyle",
  },
  {
    title: "Daily Duas",
    description: "A compilation of important supplications for various occasions.",
    category: "Duas",
  },
];

export default function EducationPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-accent">Islamic Education Hub</h1>
        <p className="mt-4 text-lg text-foreground/80 max-w-2xl mx-auto">
          Enrich your knowledge with our curated collection of Islamic resources.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {educationTopics.map((topic) => (
          <Card key={topic.title} className="flex flex-col justify-between transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1 bg-card">
            <CardHeader>
              <CardDescription className="text-primary font-semibold mb-2">{topic.category}</CardDescription>
              <CardTitle className="font-headline text-2xl text-accent">{topic.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/70 mb-6">{topic.description}</p>
              <Button asChild variant="link" className="p-0 text-accent hover:text-primary">
                <Link href="#">Read More &rarr;</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
