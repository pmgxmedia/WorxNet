import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Save, X, Eye, Upload, Image } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { FlashAd, InsertFlashAd } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { ObjectUploader } from "@/components/ObjectUploader";
import type { UploadResult } from "@uppy/core";

interface FlashAdForm extends Omit<InsertFlashAd, 'createdBy'> {}

export default function FlashAdsManager() {
  const [editingAd, setEditingAd] = useState<FlashAd | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [previewAd, setPreviewAd] = useState<FlashAd | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<FlashAdForm>({
    title: "",
    subtitle: "",
    imageUrl: "",
    isActive: true,
    priority: 1,
    displayDuration: 3000,
  });
  const [isUploading, setIsUploading] = useState(false);

  const { data: flashAds = [], isLoading } = useQuery<FlashAd[]>({
    queryKey: ["/api/admin/flash-ads"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: FlashAdForm) => {
      const response = await fetch("/api/admin/flash-ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create flash ad");
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/flash-ads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/flash-ads"] });
      toast({ title: "Success", description: "Flash ad created successfully" });
      resetForm();
    },
    onError: () => {
      toast({ 
        title: "Error", 
        description: "Failed to create flash ad",
        variant: "destructive"
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<FlashAdForm> }) => {
      const response = await fetch(`/api/admin/flash-ads/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update flash ad");
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/flash-ads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/flash-ads"] });
      toast({ title: "Success", description: "Flash ad updated successfully" });
      setEditingAd(null);
    },
    onError: () => {
      toast({ 
        title: "Error", 
        description: "Failed to update flash ad",
        variant: "destructive"
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/flash-ads/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete flash ad");
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/flash-ads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/flash-ads"] });
      toast({ title: "Success", description: "Flash ad deleted successfully" });
    },
    onError: () => {
      toast({ 
        title: "Error", 
        description: "Failed to delete flash ad",
        variant: "destructive"
      });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      subtitle: "",
      imageUrl: "",
      isActive: true,
      priority: 1,
      displayDuration: 3000,
    });
    setIsCreating(false);
    setEditingAd(null);
  };

  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.subtitle.trim()) {
      toast({ 
        title: "Validation Error", 
        description: "Title and subtitle are required",
        variant: "destructive"
      });
      return;
    }

    if (editingAd) {
      updateMutation.mutate({ id: editingAd.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const startEdit = (ad: FlashAd) => {
    setEditingAd(ad);
    setFormData({
      title: ad.title,
      subtitle: ad.subtitle,
      imageUrl: ad.imageUrl || "",
      isActive: ad.isActive,
      priority: ad.priority,
      displayDuration: ad.displayDuration,
    });
    setIsCreating(false);
  };

  const startCreate = () => {
    setIsCreating(true);
    setEditingAd(null);
    setFormData({
      title: "",
      subtitle: "",
      imageUrl: "",
      isActive: true,
      priority: 1,
      displayDuration: 3000,
    });
  };

  // Image upload handlers
  const handleGetUploadParameters = async () => {
    const response = await fetch("/api/admin/flash-ads/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) throw new Error("Failed to get upload URL");
    const { uploadURL } = await response.json();
    return {
      method: "PUT" as const,
      url: uploadURL,
    };
  };

  const handleImageUploadComplete = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      const imageURL = uploadedFile.uploadURL;
      setFormData(prev => ({ ...prev, imageUrl: imageURL }));
      
      toast({
        title: "Success",
        description: "Image uploaded successfully",
      });
    }
  };

  const removeImage = () => {
    setFormData(prev => ({ ...prev, imageUrl: "" }));
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Flash Ads Manager</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">Loading flash ads...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Flash Ads Manager</CardTitle>
          <Button onClick={startCreate} data-testid="button-create-flash-ad">
            <Plus className="w-4 h-4 mr-2" />
            Create Flash Ad
          </Button>
        </CardHeader>
        <CardContent>
          {(isCreating || editingAd) && (
            <div className="mb-6 p-4 border rounded-lg bg-muted/50">
              <h3 className="text-lg font-semibold mb-4">
                {editingAd ? "Edit Flash Ad" : "Create New Flash Ad"}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter flash ad title"
                    data-testid="input-flash-title"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority (1 = highest)</Label>
                  <Input
                    id="priority"
                    type="number"
                    min="1"
                    value={formData.priority}
                    onChange={(e) => setFormData(prev => ({ ...prev, priority: parseInt(e.target.value) || 1 }))}
                    data-testid="input-flash-priority"
                  />
                </div>
                
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="subtitle">Subtitle</Label>
                  <Textarea
                    id="subtitle"
                    value={formData.subtitle}
                    onChange={(e) => setFormData(prev => ({ ...prev, subtitle: e.target.value }))}
                    placeholder="Enter flash ad subtitle"
                    rows={3}
                    data-testid="input-flash-subtitle"
                  />
                </div>

                {/* Image Upload Section */}
                <div className="space-y-2 md:col-span-2">
                  <Label>Flash Ad Image (Optional)</Label>
                  <div className="space-y-2">
                    {formData.imageUrl ? (
                      <div className="relative">
                        <img 
                          src={formData.imageUrl} 
                          alt="Flash ad preview" 
                          className="w-full h-32 object-cover rounded-lg border"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute top-2 right-2"
                          onClick={removeImage}
                          data-testid="button-remove-image"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <ObjectUploader
                        maxNumberOfFiles={1}
                        maxFileSize={10485760}
                        onGetUploadParameters={handleGetUploadParameters}
                        onComplete={handleImageUploadComplete}
                        buttonClassName="w-full"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Image
                      </ObjectUploader>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Upload an image to display with your flash ad (max 10MB)
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isActive"
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                    data-testid="switch-flash-active"
                  />
                  <Label htmlFor="isActive">Active</Label>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="duration">Display Duration (ms)</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="1000"
                    step="500"
                    value={formData.displayDuration}
                    onChange={(e) => setFormData(prev => ({ ...prev, displayDuration: parseInt(e.target.value) || 3000 }))}
                    data-testid="input-flash-duration"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-2 mt-4">
                <Button variant="outline" onClick={resetForm} data-testid="button-cancel-flash">
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <Button 
                  onClick={handleSubmit} 
                  disabled={createMutation.isPending || updateMutation.isPending}
                  data-testid="button-save-flash"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {editingAd ? "Update" : "Create"}
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {flashAds.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No flash ads created yet. Create your first flash ad to get started.
              </div>
            ) : (
              flashAds.map((ad) => (
                <div 
                  key={ad.id} 
                  className="flex items-center justify-between p-4 border rounded-lg"
                  data-testid={`flash-ad-${ad.id}`}
                >
                  <div className="flex items-center space-x-4 flex-1">
                    {ad.imageUrl && (
                      <img 
                        src={ad.imageUrl} 
                        alt={ad.title}
                        className="w-16 h-16 object-cover rounded-lg border"
                      />
                    )}
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-semibold">{ad.title}</h4>
                        <Badge variant={ad.isActive ? "default" : "secondary"}>
                          {ad.isActive ? "Active" : "Inactive"}
                        </Badge>
                        <Badge variant="outline">Priority: {ad.priority}</Badge>
                        {ad.imageUrl && <Badge variant="outline"><Image className="w-3 h-3 mr-1" />Image</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{ad.subtitle}</p>
                      <p className="text-xs text-muted-foreground">
                        Duration: {ad.displayDuration}ms | Created: {new Date(ad.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" data-testid={`button-preview-${ad.id}`}>
                          <Eye className="w-4 h-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Flash Ad Preview</DialogTitle>
                        </DialogHeader>
                        <div className="text-center p-8 bg-muted/30 rounded-lg">
                          {ad.imageUrl && (
                            <img 
                              src={ad.imageUrl} 
                              alt={ad.title}
                              className="w-full max-w-md mx-auto h-48 object-cover rounded-lg border mb-4"
                            />
                          )}
                          <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                            {ad.title}
                          </h2>
                          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                            {ad.subtitle}
                          </p>
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => startEdit(ad)}
                      data-testid={`button-edit-${ad.id}`}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="destructive" 
                      size="sm" 
                      onClick={() => deleteMutation.mutate(ad.id)}
                      disabled={deleteMutation.isPending}
                      data-testid={`button-delete-${ad.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}