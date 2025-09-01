import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import type { FlashAd } from "@shared/schema";

interface FlashContentProps {
  className?: string;
}

export default function FlashContent({ className = "" }: FlashContentProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  const { data: flashAds = [], isLoading } = useQuery<FlashAd[]>({
    queryKey: ["/api/flash-ads"],
  });

  // Cycle through flash ads
  useEffect(() => {
    if (flashAds.length === 0) return;

    const currentAd = flashAds[currentIndex];
    const duration = currentAd?.displayDuration || 3000;

    const fadeTimer = setTimeout(() => {
      setIsVisible(false);
    }, duration - 500); // Start fade 500ms before switching

    const switchTimer = setTimeout(() => {
      setCurrentIndex((prevIndex) => 
        prevIndex === flashAds.length - 1 ? 0 : prevIndex + 1
      );
      setIsVisible(true);
    }, duration);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(switchTimer);
    };
  }, [currentIndex, flashAds]);

  // Show loading state or fallback content
  if (isLoading || flashAds.length === 0) {
    return (
      <div className={`text-center mb-12 ${className}`}>
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Expert Services Available</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          From residential security to enterprise networking, find verified specialists for all your technical needs.
        </p>
      </div>
    );
  }

  const currentAd = flashAds[currentIndex];

  return (
    <div 
      className={`text-center mb-12 transition-all duration-500 ease-in-out ${
        isVisible ? 'opacity-100 transform translate-y-0' : 'opacity-60 transform translate-y-1'
      } ${className}`}
      data-testid="flash-content"
    >
      {/* Flash ad image */}
      {currentAd.imageUrl && (
        <div className="mb-6">
          <img 
            src={currentAd.imageUrl} 
            alt={currentAd.title}
            className="w-full max-w-md mx-auto h-48 object-cover rounded-lg border shadow-lg transition-all duration-500"
            data-testid="flash-image"
          />
        </div>
      )}
      
      <h2 
        className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent animate-pulse"
        data-testid="flash-title"
      >
        {currentAd.title}
      </h2>
      <p 
        className="text-lg text-muted-foreground max-w-2xl mx-auto transition-all duration-300"
        data-testid="flash-subtitle"
      >
        {currentAd.subtitle}
      </p>
      
      {/* Flash indicator dots */}
      {flashAds.length > 1 && (
        <div className="flex justify-center mt-4 space-x-2" data-testid="flash-indicators">
          {flashAds.map((_, index) => (
            <button
              key={index}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentIndex 
                  ? 'bg-primary scale-125' 
                  : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
              }`}
              onClick={() => {
                setCurrentIndex(index);
                setIsVisible(true);
              }}
              data-testid={`flash-indicator-${index}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}