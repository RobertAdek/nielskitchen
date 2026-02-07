import { Link } from "wouter";
import { ArrowLeft, Image, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import type { GalleryItem } from "@shared/schema";

export default function Gallery() {
  const { data: galleryItems = [], isLoading } = useQuery<GalleryItem[]>({
    queryKey: ["/api/gallery"],
  });

  const getMediaUrl = (objectPath: string) => {
    return objectPath;
  };

  return (
    <div className="min-h-screen bg-black">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-20">
        <Link href="/">
          <Button variant="ghost" className="mb-8 text-[hsl(42_60%_60%)] hover:text-gold" data-testid="button-back-home">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 md:mb-12">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-gradient-gold mb-3 md:mb-4">
              Our Portfolio
            </h1>
            <p className="text-[hsl(40_10%_55%)] max-w-2xl text-sm sm:text-lg">
              Celebrating memorable moments through exceptional catering. Here's a glimpse of the events we've had the honor to serve.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="bg-[hsl(28_12%_9%)] border-[hsl(35_15%_18%)] animate-pulse">
                <div className="h-48 bg-[hsl(28_15%_12%)]" />
                <CardContent className="p-4">
                  <div className="h-4 bg-[hsl(28_15%_12%)] rounded w-3/4 mb-2" />
                  <div className="h-3 bg-[hsl(28_15%_12%)] rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : galleryItems.length === 0 ? (
          <div className="text-center py-20">
            <div className="h-24 w-24 rounded-full bg-[hsl(28_12%_12%)] flex items-center justify-center mx-auto mb-6">
              <Image className="h-12 w-12 text-[hsl(35_15%_30%)]" />
            </div>
            <h3 className="font-serif text-2xl text-cream mb-2">Coming Soon</h3>
            <p className="text-[hsl(40_10%_45%)] mb-6">
              Our gallery is being updated with beautiful moments from our events
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {galleryItems.map((item) => (
              <Card 
                key={item.id} 
                className="bg-[hsl(28_12%_9%)] border-[hsl(35_15%_18%)] overflow-hidden group"
                data-testid={`gallery-item-${item.id}`}
              >
                <div className="relative h-36 sm:h-48 bg-[hsl(28_15%_12%)]">
                  {item.mediaType === "video" ? (
                    <video
                      src={getMediaUrl(item.objectPath)}
                      className="w-full h-full object-cover"
                      controls
                    />
                  ) : (
                    <img
                      src={getMediaUrl(item.objectPath)}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute top-2 left-2">
                    {item.mediaType === "video" ? (
                      <div className="bg-black/60 rounded-full p-1.5">
                        <Video className="h-4 w-4 text-white" />
                      </div>
                    ) : (
                      <div className="bg-black/60 rounded-full p-1.5">
                        <Image className="h-4 w-4 text-white" />
                      </div>
                    )}
                  </div>
                </div>
                <CardContent className="p-3 sm:p-4">
                  <h3 className="font-serif text-sm sm:text-lg text-cream mb-1">{item.title}</h3>
                  {item.eventType && (
                    <p className="text-gold text-xs sm:text-sm mb-1 sm:mb-2">{item.eventType}</p>
                  )}
                  {item.description && (
                    <p className="text-[hsl(40_10%_50%)] text-xs sm:text-sm line-clamp-2">{item.description}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="mt-10 md:mt-16 text-center bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_8%)] border border-[hsl(35_15%_18%)] rounded-lg p-6 sm:p-10">
          <h2 className="font-serif text-2xl sm:text-3xl text-cream mb-3 md:mb-4">
            Let Us Create Your Next Celebration
          </h2>
          <p className="text-[hsl(40_10%_55%)] mb-6 md:mb-8 max-w-xl mx-auto text-sm sm:text-base">
            Your special event deserves exceptional catering. Let Niel's Kitchen bring your vision to life with our premium services.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/catering">
              <Button className="bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold px-8" data-testid="button-request-catering">
                Request Catering Quote
              </Button>
            </Link>
            <a href="https://wa.me/13177601549" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="border-[hsl(42_50%_35%)] text-gold hover:bg-[hsl(42_50%_25%/0.2)] px-8" data-testid="button-contact-us">
                Contact Us
              </Button>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
