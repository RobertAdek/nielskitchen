import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAdminAuth } from "@/lib/admin-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useUpload } from "@/hooks/use-upload";
import { Plus, Trash2, Upload, Image, Video, Loader2 } from "lucide-react";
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

export default function AdminGallery() {
  const { authFetch } = useAdminAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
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
      const res = await authFetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to create gallery item");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/gallery"] });
      toast({ title: "Media added to gallery" });
      setIsUploadOpen(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteGalleryItem = useMutation({
    mutationFn: async (id: string) => {
      const res = await authFetch(`/api/admin/gallery/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to delete gallery item");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/gallery"] });
      toast({ title: "Media removed from gallery" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const resetForm = () => {
    setUploadForm({ title: "", description: "", eventType: "" });
    setSelectedFile(null);
    setUploadedObjectPath(null);
  };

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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-primary">Gallery Management</h1>
          <p className="text-muted-foreground">Add and manage photos and videos in your portfolio</p>
        </div>
        <Dialog open={isUploadOpen} onOpenChange={(open) => { setIsUploadOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-add-media">
              <Plus className="h-4 w-4" />
              Add Media
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Upload to Gallery</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Title *</Label>
                <Input
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                  placeholder="e.g., Elegant Wedding Reception"
                  data-testid="input-gallery-title"
                />
              </div>

              <div className="space-y-2">
                <Label>Event Type</Label>
                <Select
                  value={uploadForm.eventType}
                  onValueChange={(value) => setUploadForm({ ...uploadForm, eventType: value })}
                >
                  <SelectTrigger data-testid="select-gallery-event-type">
                    <SelectValue placeholder="Select event type" />
                  </SelectTrigger>
                  <SelectContent>
                    {EVENT_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                  placeholder="Brief description of the event..."
                  rows={3}
                  data-testid="input-gallery-description"
                />
              </div>

              <div className="space-y-2">
                <Label>Upload Image or Video *</Label>
                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                  {selectedFile ? (
                    <div className="space-y-2">
                      <p className="text-sm">{selectedFile.name}</p>
                      {isUploading && (
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full transition-all duration-300" 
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
                      <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-muted-foreground text-sm">Click to select image or video</p>
                      <p className="text-muted-foreground/70 text-xs mt-1">Max 10MB</p>
                      <input
                        type="file"
                        accept="image/*,video/*"
                        onChange={handleFileSelect}
                        className="hidden"
                        data-testid="input-gallery-file"
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsUploadOpen(false)} className="flex-1">
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!uploadForm.title || !uploadedObjectPath || createGalleryItem.isPending}
                  className="flex-1"
                  data-testid="button-submit-gallery"
                >
                  {createGalleryItem.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Add to Gallery
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Gallery Items ({galleryItems.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : galleryItems.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Image className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No media yet</p>
              <p className="text-sm">Add photos and videos to showcase your events</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {galleryItems.map((item) => (
                <div 
                  key={item.id} 
                  className="relative group border rounded-lg overflow-hidden"
                  data-testid={`gallery-admin-item-${item.id}`}
                >
                  <div className="h-40 bg-muted">
                    {item.mediaType === "video" ? (
                      <video
                        src={item.objectPath}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={item.objectPath}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="absolute top-2 left-2">
                    {item.mediaType === "video" ? (
                      <div className="bg-black/60 rounded-full p-1.5">
                        <Video className="h-3 w-3 text-white" />
                      </div>
                    ) : (
                      <div className="bg-black/60 rounded-full p-1.5">
                        <Image className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </div>
                  <Button
                    size="icon"
                    variant="destructive"
                    className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => deleteGalleryItem.mutate(item.id)}
                    disabled={deleteGalleryItem.isPending}
                    data-testid={`button-delete-gallery-${item.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <div className="p-3">
                    <h3 className="font-medium text-sm truncate">{item.title}</h3>
                    {item.eventType && (
                      <p className="text-xs text-primary">{item.eventType}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
