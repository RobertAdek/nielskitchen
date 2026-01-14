import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Upload, Trash2, Image, Video, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useUpload } from "@/hooks/use-upload";
import type { GalleryItem } from "@shared/schema";

const EVENT_TYPES = [
  "Wedding",
  "Corporate Event",
  "Birthday Party",
  "Baby Shower",
  "Graduation",
  "Anniversary",
  "Private Dinner",
  "Other"
];

export default function Gallery() {
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    title: "",
    description: "",
    eventType: "",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedObjectPath, setUploadedObjectPath] = useState<string | null>(null);

  const { data: galleryItems = [], isLoading } = useQuery<GalleryItem[]>({
    queryKey: ["/api/gallery"],
  });

  const { uploadFile, isUploading, progress } = useUpload({
    onSuccess: (response) => {
      setUploadedObjectPath(response.objectPath);
    },
  });

  const createGalleryItem = useMutation({
    mutationFn: async (data: { title: string; description: string; eventType: string; mediaType: string; objectPath: string }) => {
      return apiRequest("POST", "/api/gallery", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/gallery"] });
      setIsUploadOpen(false);
      setUploadForm({ title: "", description: "", eventType: "" });
      setSelectedFile(null);
      setUploadedObjectPath(null);
    },
  });

  const deleteGalleryItem = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/gallery/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/gallery"] });
    },
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      await uploadFile(file);
    }
  };

  const handleSubmit = () => {
    if (!uploadedObjectPath || !uploadForm.title) return;
    
    const mediaType = selectedFile?.type.startsWith("video/") ? "video" : "image";
    
    createGalleryItem.mutate({
      title: uploadForm.title,
      description: uploadForm.description,
      eventType: uploadForm.eventType,
      mediaType,
      objectPath: uploadedObjectPath,
    });
  };

  const getMediaUrl = (objectPath: string) => {
    return objectPath;
  };

  return (
    <div className="min-h-screen bg-black">
      <div className="container px-4 md:px-6 py-12 md:py-20">
        <Link href="/">
          <Button variant="ghost" className="mb-8 text-[hsl(42_60%_60%)] hover:text-gold" data-testid="button-back-home">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-12">
          <div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-gradient-gold mb-4">
              Our Portfolio
            </h1>
            <p className="text-[hsl(40_10%_55%)] max-w-2xl text-lg">
              Celebrating memorable moments through exceptional catering. Here's a glimpse of the events we've had the honor to serve.
            </p>
          </div>

          <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold" data-testid="button-upload-media">
                <Plus className="h-4 w-4 mr-2" />
                Add Media
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[hsl(28_12%_9%)] border-[hsl(35_15%_18%)] max-w-md">
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl text-cream">Upload to Gallery</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label className="text-cream">Title *</Label>
                  <Input
                    value={uploadForm.title}
                    onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                    placeholder="e.g., Elegant Wedding Reception"
                    className="bg-black/50 border-[hsl(35_15%_25%)] text-cream"
                    data-testid="input-upload-title"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-cream">Event Type</Label>
                  <Select
                    value={uploadForm.eventType}
                    onValueChange={(value) => setUploadForm({ ...uploadForm, eventType: value })}
                  >
                    <SelectTrigger className="bg-black/50 border-[hsl(35_15%_25%)] text-cream" data-testid="select-event-type">
                      <SelectValue placeholder="Select event type" />
                    </SelectTrigger>
                    <SelectContent className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_25%)]">
                      {EVENT_TYPES.map((type) => (
                        <SelectItem key={type} value={type} className="text-cream hover:bg-[hsl(35_15%_20%)]">
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-cream">Description</Label>
                  <Textarea
                    value={uploadForm.description}
                    onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                    placeholder="Brief description of the event..."
                    className="bg-black/50 border-[hsl(35_15%_25%)] text-cream resize-none"
                    rows={3}
                    data-testid="input-upload-description"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-cream">Upload Image or Video *</Label>
                  <div className="border-2 border-dashed border-[hsl(35_15%_25%)] rounded-lg p-6 text-center">
                    {selectedFile ? (
                      <div className="space-y-2">
                        <p className="text-cream text-sm">{selectedFile.name}</p>
                        {isUploading && (
                          <div className="w-full bg-[hsl(35_15%_15%)] rounded-full h-2">
                            <div 
                              className="bg-gold h-2 rounded-full transition-all duration-300" 
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        )}
                        {uploadedObjectPath && (
                          <p className="text-green-500 text-sm">Upload complete!</p>
                        )}
                      </div>
                    ) : (
                      <label className="cursor-pointer block">
                        <Upload className="h-8 w-8 text-[hsl(40_10%_40%)] mx-auto mb-2" />
                        <p className="text-[hsl(40_10%_50%)] text-sm">Click to select image or video</p>
                        <p className="text-[hsl(40_10%_35%)] text-xs mt-1">Max 10MB</p>
                        <input
                          type="file"
                          accept="image/*,video/*"
                          onChange={handleFileSelect}
                          className="hidden"
                          data-testid="input-file-upload"
                        />
                      </label>
                    )}
                  </div>
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={!uploadForm.title || !uploadedObjectPath || createGalleryItem.isPending}
                  className="w-full bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold"
                  data-testid="button-submit-upload"
                >
                  {createGalleryItem.isPending ? "Saving..." : "Add to Gallery"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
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
            <h3 className="font-serif text-2xl text-cream mb-2">No Media Yet</h3>
            <p className="text-[hsl(40_10%_45%)] mb-6">
              Upload images and videos to showcase your catering events
            </p>
            <Button
              onClick={() => setIsUploadOpen(true)}
              className="bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold"
              data-testid="button-upload-first"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload First Media
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {galleryItems.map((item) => (
              <Card 
                key={item.id} 
                className="bg-[hsl(28_12%_9%)] border-[hsl(35_15%_18%)] overflow-hidden group"
              >
                <div className="relative h-48 bg-[hsl(28_15%_12%)]">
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
                  <Button
                    size="icon"
                    variant="ghost"
                    className="absolute top-2 right-2 bg-black/60 hover:bg-red-600/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => deleteGalleryItem.mutate(item.id)}
                    data-testid={`button-delete-${item.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-serif text-lg text-cream mb-1">{item.title}</h3>
                  {item.eventType && (
                    <p className="text-gold text-sm mb-2">{item.eventType}</p>
                  )}
                  {item.description && (
                    <p className="text-[hsl(40_10%_50%)] text-sm line-clamp-2">{item.description}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="mt-16 text-center bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_8%)] border border-[hsl(35_15%_18%)] rounded-lg p-10">
          <h2 className="font-serif text-3xl text-cream mb-4">
            Let Us Create Your Next Celebration
          </h2>
          <p className="text-[hsl(40_10%_55%)] mb-8 max-w-xl mx-auto">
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
