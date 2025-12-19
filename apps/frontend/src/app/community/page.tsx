import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, Clock, MapPin } from "lucide-react";
import { messages } from '@/messages';

const t = messages.CommunityPage;

const eventKeys = ['EidPrayer', 'YouthWorkshop', 'TafsirCircle', 'CulturalFestival'];

export default function CommunityPage() {
  const events = eventKeys.map(key => ({
    key: key,
    ...t.events[key as keyof typeof t.events],
  }));

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-accent">{t.title}</h1>
        <p className="mt-4 text-lg text-foreground/80 max-w-2xl mx-auto">
          {t.description}
        </p>
      </div>

      <div className="space-y-8 max-w-4xl mx-auto">
        {events.map((event) => (
          <Card key={event.key} className="transition-all duration-300 ease-in-out hover:shadow-lg bg-card">
            <CardHeader>
              <CardDescription className="text-primary font-semibold">{event.category}</CardDescription>
              <CardTitle className="font-bold text-2xl text-accent">{event.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/70 mb-4">{event.description}</p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-foreground/80">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span>{event.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  <span>{event.time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span>{event.location}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

