import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, Clock, MapPin } from "lucide-react";

const events = [
  {
    title: "Eid al-Adha Prayer Schedule",
    description: "Join us for the community Eid prayer. Please bring your own prayer mat.",
    date: "June 16, 2024",
    time: "8:00 AM",
    location: "Anwar Mosque, Addis Ababa",
    category: "Religious Event",
  },
  {
    title: "Youth Leadership Workshop",
    description: "A workshop aimed at empowering the next generation of community leaders.",
    date: "July 5, 2024",
    time: "2:00 PM - 5:00 PM",
    location: "Community Center Hall",
    category: "Workshop",
  },
  {
    title: "Weekly Tafsir Circle",
    description: "Join Sheikh Abdulrahman for the weekly Quran tafsir session after Isha prayer.",
    date: "Every Friday",
    time: "8:30 PM",
    location: "Online via Zoom",
    category: "Lecture",
  },
  {
    title: "Harari Cultural Festival",
    description: "Celebrate the rich culture of the Harari people with food, music, and art.",
    date: "August 12, 2024",
    time: "10:00 AM onwards",
    location: "Harar City Park",
    category: "Cultural Event",
  },
];

export default function CommunityPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-accent">Community News & Events</h1>
        <p className="mt-4 text-lg text-foreground/80 max-w-2xl mx-auto">
          Stay connected with the latest happenings in our community.
        </p>
      </div>

      <div className="space-y-8 max-w-4xl mx-auto">
        {events.map((event) => (
          <Card key={event.title} className="transition-all duration-300 ease-in-out hover:shadow-lg bg-card">
            <CardHeader>
              <CardDescription className="text-primary font-semibold">{event.category}</CardDescription>
              <CardTitle className="font-headline text-2xl text-accent">{event.title}</CardTitle>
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
