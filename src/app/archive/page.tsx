import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Image from "next/image";

const archiveItems = [
  {
    title: "Anwar Mosque Archives",
    description: "Historical documents from the establishment of Anwar Mosque in Addis Ababa.",
    image: "https://placehold.co/600x400.png",
    aiHint: "old mosque",
    category: "Documents"
  },
  {
    title: "Harari Wedding Attire",
    description: "Photographs of traditional wedding attire from the Harari region, circa 1950.",
    image: "https://placehold.co/600x400.png",
    aiHint: "traditional wedding",
    category: "Photos"
  },
  {
    title: "Somali Elder Interview",
    description: "Oral history recording of a respected community elder from the Somali region.",
    image: "https://placehold.co/600x400.png",
    aiHint: "elder person",
    category: "Oral History"
  },
  {
    title: "Student Union Newsletter",
    description: "A collection of newsletters from Muslim student unions in the 1970s.",
    image: "https://placehold.co/600x400.png",
    aiHint: "old newspaper",
    category: "Publications"
  },
    {
    title: "Ancient Quranic Manuscript",
    description: "Digitized pages from a 15th-century Quranic manuscript found in a rural village.",
    image: "https://placehold.co/600x400.png",
    aiHint: "ancient manuscript",
    category: "Manuscripts"
  },
  {
    title: "Afar Community Gathering",
    description: "Photographs capturing a significant community event in the Afar region.",
    image: "https://placehold.co/600x400.png",
    aiHint: "community gathering",
    category: "Photos"
  },
];

export default function ArchivePage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-accent">Digital Archive</h1>
        <p className="mt-4 text-lg text-foreground/80 max-w-2xl mx-auto">
          Preserving and showcasing the rich history of Ethiopian Muslim communities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {archiveItems.map((item) => (
          <Card key={item.title} className="overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1 bg-card">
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
