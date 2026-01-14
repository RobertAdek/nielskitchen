import { useQuery, useMutation } from "@tanstack/react-query";
import { useAdminAuth } from "@/lib/admin-context";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save, Phone, Mail, MapPin, Instagram, Globe } from "lucide-react";
import { useState, useEffect } from "react";

interface Setting {
  id: number;
  key: string;
  value: string | null;
  type: string;
  description: string | null;
}

export default function AdminSettings() {
  const { headers } = useAdminAuth();
  const { toast } = useToast();
  const [formData, setFormData] = useState<Record<string, string>>({});

  const { data: settings = [], isLoading } = useQuery<Setting[]>({
    queryKey: ["/api/admin/settings"],
    queryFn: async () => {
      const res = await fetch("/api/admin/settings", { headers });
      if (!res.ok) throw new Error("Failed to fetch settings");
      return res.json();
    },
  });

  useEffect(() => {
    if (settings.length > 0) {
      const data: Record<string, string> = {};
      settings.forEach((s) => {
        data[s.key] = s.value || "";
      });
      setFormData(data);
    }
  }, [settings]);

  const updateMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      const res = await fetch(`/api/admin/settings/${key}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ value }),
      });
      if (!res.ok) throw new Error("Failed to update setting");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
      toast({ title: "Setting updated" });
    },
    onError: () => {
      toast({ title: "Failed to update setting", variant: "destructive" });
    },
  });

  const handleSave = (key: string) => {
    updateMutation.mutate({ key, value: formData[key] || "" });
  };

  const handleChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const settingsConfig = [
    {
      title: "Contact Information",
      description: "Business contact details shown on the website",
      icon: Phone,
      fields: [
        { key: "business_phone", label: "Phone Number", icon: Phone },
        { key: "business_email", label: "Email Address", icon: Mail },
        { key: "business_address", label: "Address", icon: MapPin },
        { key: "whatsapp_number", label: "WhatsApp Number", icon: Phone },
      ],
    },
    {
      title: "Social Media",
      description: "Social media links displayed on the website",
      icon: Instagram,
      fields: [
        { key: "instagram_url", label: "Instagram URL", icon: Instagram },
        { key: "tiktok_url", label: "TikTok URL", icon: Globe },
        { key: "snapchat_url", label: "Snapchat URL", icon: Globe },
      ],
    },
    {
      title: "Payment Information",
      description: "Payment details for customer orders",
      icon: Mail,
      fields: [
        { key: "zelle_email", label: "Zelle Email", icon: Mail },
        { key: "cashapp_handle", label: "CashApp Handle", icon: Globe },
      ],
    },
    {
      title: "Banner Announcement",
      description: "Display a banner message across the website",
      icon: Globe,
      fields: [
        { key: "banner_text", label: "Banner Text", icon: Globe },
      ],
      toggleField: { key: "banner_active", label: "Show Banner" },
    },
  ];

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary">Settings</h1>
        <p className="text-muted-foreground">Manage website settings and configuration</p>
      </div>

      <div className="space-y-6">
        {settingsConfig.map((section) => (
          <Card key={section.title}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <section.icon className="h-5 w-5 text-primary" />
                {section.title}
              </CardTitle>
              <CardDescription>{section.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {section.fields.map((field) => (
                <div key={field.key} className="flex flex-col sm:flex-row sm:items-end gap-4">
                  <div className="flex-1 space-y-2">
                    <Label htmlFor={field.key}>{field.label}</Label>
                    <div className="relative">
                      <field.icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id={field.key}
                        value={formData[field.key] || ""}
                        onChange={(e) => handleChange(field.key, e.target.value)}
                        className="pl-10"
                        data-testid={`input-${field.key}`}
                      />
                    </div>
                  </div>
                  <Button
                    onClick={() => handleSave(field.key)}
                    disabled={updateMutation.isPending}
                    data-testid={`button-save-${field.key}`}
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              ))}

              {section.toggleField && (
                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="space-y-0.5">
                    <Label>{section.toggleField.label}</Label>
                    <p className="text-sm text-muted-foreground">
                      Toggle to show or hide the banner
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={formData[section.toggleField.key] === "true"}
                      onCheckedChange={(checked) => {
                        handleChange(section.toggleField!.key, String(checked));
                        updateMutation.mutate({ key: section.toggleField!.key, value: String(checked) });
                      }}
                      data-testid={`switch-${section.toggleField.key}`}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
