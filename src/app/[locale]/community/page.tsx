import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, Clock, MapPin } from "lucide-react";
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';

const eventKeys = ['EidPrayer', 'YouthWorkshop', 'TafsirCircle', 'CulturalFestival'];

export default async function CommunityPage({params: {locale}}: {params: {locale: string}}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('CommunityPage');

  const events = eventKeys.map(key => ({
    key: key,
    title: t(`events.${key}.title`),
    description: t(`events.${key}.description`),
    date: t(`events.${key}.date`),
    time: t(`events.${key}.time`),
    location: t(`events.${key}.location`),
    category: t(`events.${key}.category`),
  }));

  return (
    <div className="container mx-auto px-4 py-12 md:py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-headline font-bold text-accent mb-4">
          {t('title')}
        </h1>
        <p className="mt-4 text-lg md:text-xl text-foreground/80 max-w-3xl mx-auto leading-relaxed">
          {t('description')}
        </p>
        <div className="w-24 h-1 bg-primary mx-auto mt-6 rounded-full"></div>
      </div>

      <div className="space-y-6 max-w-4xl mx-auto">
        {events.map((event, index) => (
          <Card 
            key={event.key} 
            className="transition-all duration-500 ease-in-out hover:shadow-2xl hover:-translate-y-1 bg-gradient-to-br from-card to-card/80 border border-accent/20 hover:border-primary/50 group"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <CardHeader className="pb-4">
              <CardDescription className="text-primary font-semibold text-sm uppercase tracking-wide mb-2">
                {event.category}
              </CardDescription>
              <CardTitle className="font-headline text-2xl md:text-3xl text-accent group-hover:text-primary transition-colors">
                {event.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/70 mb-6 leading-relaxed group-hover:text-foreground/90 transition-colors">
                {event.description}
              </p>
              <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-foreground/80 pt-4 border-t border-accent/20">
                <div className="flex items-center gap-2 group/item">
                  <Calendar className="w-5 h-5 text-primary group-hover/item:scale-110 transition-transform" />
                  <span className="font-medium">{event.date}</span>
                </div>
                <div className="flex items-center gap-2 group/item">
                  <Clock className="w-5 h-5 text-primary group-hover/item:scale-110 transition-transform" />
                  <span className="font-medium">{event.time}</span>
                </div>
                <div className="flex items-center gap-2 group/item">
                  <MapPin className="w-5 h-5 text-primary group-hover/item:scale-110 transition-transform" />
                  <span className="font-medium">{event.location}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
