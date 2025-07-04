import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { PlayCircle, Mic } from "lucide-react";

const mediaItems = [
  {
    title: "Sermon: The Importance of Patience",
    description: "An inspiring sermon by Sheikh Jamal on the virtues of Sabr in Islam.",
    type: "Audio Sermon",
    image: "https://placehold.co/600x400.png",
    aiHint: "mosque interior",
  },
  {
    title: "Interview with a Historian",
    description: "A video interview discussing the history of Islam in the Oromo region.",
    type: "Video Interview",
    image: "https://placehold.co/600x400.png",
    aiHint: "historian portrait",
  },
  {
    title: "Oral History: A Grandmother's Tale",
    description: "Listen to a moving oral history from a community elder about life in the past.",
    type: "Oral History",
    image: "https://placehold.co/600x400.png",
    aiHint: "elderly woman",
  },
  {
    title: "Qur'an Recitation: Surah Al-Kahf",
    description: "A beautiful recitation of Surah Al-Kahf by a renowned local Qari.",
    type: "Recitation",
    image: "https://placehold.co/600x400.png",
    aiHint: "quran calligraphy",
  },
];

export default function MultimediaPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-accent">Multimedia Section</h1>
        <p className="mt-4 text-lg text-foreground/80 max-w-2xl mx-auto">
          Engage with our collection of audio sermons, video interviews, and oral histories.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {mediaItems.map((item) => (
          <Card key={item.title} className="overflow-hidden group transition-all duration-300 ease-in-out hover:shadow-xl bg-card">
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
                {item.type.includes("Video") ? "Watch Now" : "Listen Now"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
