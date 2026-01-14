import { useState } from "react";
import { useLocation } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useCustomer } from "@/lib/customer-context";
import { useAdmin } from "@/lib/admin-context";
import { Loader2, Eye, EyeOff, Shield } from "lucide-react";

type AuthMode = "login" | "register" | "setPassword";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialMode?: AuthMode;
  prefillEmail?: string;
}

export function AuthModal({ open, onOpenChange, initialMode = "login", prefillEmail }: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { toast } = useToast();
  const { login: customerLogin, register, setPassword } = useCustomer();
  const { login: adminLogin } = useAdmin();
  const [, setLocation] = useLocation();

  const [formData, setFormData] = useState({
    name: "",
    email: prefillEmail || "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (mode === "register" && !isAdminLogin) {
      if (!formData.name.trim()) newErrors.name = "Name is required";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8 && !isAdminLogin) {
      newErrors.password = "Password must be at least 8 characters";
    }
    if ((mode === "register" || mode === "setPassword") && !isAdminLogin) {
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      if (isAdminLogin) {
        await adminLogin(formData.email, formData.password);
        toast({ title: "Welcome back, Admin!" });
        onOpenChange(false);
        resetForm();
        setLocation("/admin");
      } else if (mode === "login") {
        await customerLogin(formData.email, formData.password);
        toast({ title: "Welcome back!" });
        onOpenChange(false);
        resetForm();
      } else if (mode === "register") {
        await register({
          name: formData.name,
          email: formData.email,
          phone: formData.phone || undefined,
          password: formData.password,
        });
        toast({ title: "Account created successfully!" });
        onOpenChange(false);
        resetForm();
      } else if (mode === "setPassword") {
        await setPassword(formData.email, formData.password);
        toast({ title: "Password set successfully!" });
        onOpenChange(false);
        resetForm();
      }
    } catch (error: any) {
      if (error.needsPassword) {
        setMode("setPassword");
        toast({ 
          title: "Please set a password",
          description: "We found your account but you need to create a password.",
        });
      } else {
        toast({ 
          title: isAdminLogin ? "Admin login failed" : mode === "login" ? "Login failed" : mode === "register" ? "Registration failed" : "Failed to set password",
          description: error.error || error.message || "Please try again",
          variant: "destructive" 
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ name: "", email: prefillEmail || "", phone: "", password: "", confirmPassword: "" });
    setErrors({});
    setShowPassword(false);
    setShowConfirmPassword(false);
    setIsAdminLogin(false);
    setMode("login");
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setErrors({});
    if (newMode === "register") {
      setIsAdminLogin(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md bg-card border-primary/20">
        <DialogHeader>
          <DialogTitle className="text-2xl font-serif text-primary">
            {isAdminLogin ? "Admin Login" : mode === "login" ? "Welcome Back" : mode === "register" ? "Create Account" : "Set Your Password"}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {mode === "register" && !isAdminLogin && (
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter your full name"
                className={errors.name ? "border-destructive" : ""}
                data-testid="input-auth-name"
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="Enter your email"
              className={errors.email ? "border-destructive" : ""}
              disabled={mode === "setPassword"}
              data-testid="input-auth-email"
            />
            {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
          </div>

          {mode === "register" && !isAdminLogin && (
            <div className="space-y-2">
              <Label htmlFor="phone">Phone (Optional)</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Enter your phone number"
                data-testid="input-auth-phone"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder={mode === "setPassword" ? "Create a password" : "Enter your password"}
                className={errors.password ? "border-destructive pr-10" : "pr-10"}
                data-testid="input-auth-password"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
              </Button>
            </div>
            {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
          </div>

          {(mode === "register" || mode === "setPassword") && !isAdminLogin && (
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Confirm your password"
                  className={errors.confirmPassword ? "border-destructive pr-10" : "pr-10"}
                  data-testid="input-auth-confirm-password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                </Button>
              </div>
              {errors.confirmPassword && <p className="text-sm text-destructive">{errors.confirmPassword}</p>}
            </div>
          )}

          {mode === "login" && (
            <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Admin Login</span>
              </div>
              <Switch
                checked={isAdminLogin}
                onCheckedChange={setIsAdminLogin}
                data-testid="switch-admin-login"
              />
            </div>
          )}

          <Button 
            type="submit" 
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            disabled={isLoading}
            data-testid="button-auth-submit"
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isAdminLogin ? "Login as Admin" : mode === "login" ? "Login" : mode === "register" ? "Create Account" : "Set Password"}
          </Button>
        </form>

        {mode !== "setPassword" && !isAdminLogin && (
          <div className="mt-4 text-center text-sm text-muted-foreground">
            {mode === "login" ? (
              <>
                Don't have an account?{" "}
                <button
                  type="button"
                  className="text-primary hover:underline font-medium"
                  onClick={() => switchMode("register")}
                  data-testid="link-switch-to-register"
                >
                  Create one
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  className="text-primary hover:underline font-medium"
                  onClick={() => switchMode("login")}
                  data-testid="link-switch-to-login"
                >
                  Login
                </button>
              </>
            )}
          </div>
        )}

        {mode === "setPassword" && (
          <p className="mt-4 text-center text-sm text-muted-foreground">
            We've saved your details from a previous order. Create a password to access your account.
          </p>
        )}

        {isAdminLogin && (
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Use admin credentials to access the dashboard
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
