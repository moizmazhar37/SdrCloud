'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Bot, Eye, EyeOff, Loader2 } from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';
import { toast } from 'sonner';
import ApiConfig from '@/config/ApiConfig';
import * as yup from 'yup';
import { onAuthStateChanged, notifyAuthChange } from '@/lib/auth';

const validationSchema = yup.object().shape({
  email: yup
    .string()
    .email("A valid email address is required. (e.g. user@example.com)")
    .required("A valid email address is required. (e.g. user@example.com)"),
  password: yup
    .string()
    .min(8, "Password must be between 8 and 16 characters")
    .max(16, "Password must be between 8 and 16 characters")
    .required("Password is required")
});

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [isRememberMe, setIsRememberMe] = React.useState(
    typeof window !== 'undefined' && localStorage.getItem("remembered_password") != null
  );
  const [formData, setFormData] = React.useState({
    email: typeof window !== 'undefined' ? localStorage.getItem("remembered_email") || "" : "",
    password: typeof window !== 'undefined' ? localStorage.getItem("remembered_password") || "" : ""
  });
  const [errors, setErrors] = React.useState<{email?: string, password?: string}>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const validateForm = async () => {
    try {
      await validationSchema.validate(formData, { abortEarly: false });
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const newErrors: {email?: string, password?: string} = {};
        error.inner.forEach((err) => {
          if (err.path) {
            newErrors[err.path as keyof typeof newErrors] = err.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const isValid = await validateForm();
    if (!isValid) return;

    setIsLoading(true);

    try {
      const response = await axios({
        url: ApiConfig.login,
        method: "POST",
        data: {
          email: formData.email.toLowerCase(),
          password: formData.password,
        },
      });

      if (response?.status === 200) {
        // Store authentication data
        window.localStorage.setItem(
          "email",
          response?.data?.user_details?.email
        );
        window.localStorage.setItem(
          "userType",
          response?.data?.user_details?.role
        );
        window.localStorage.setItem("token", response?.data?.token);
        window.localStorage.setItem("_id", response?.data?.user_details?.id);

        toast.success(
          `${response?.data?.user_details?.role} logged in successfully`
        );

        // Handle remember me (separate from auth data)
        if (isRememberMe) {
          localStorage.setItem("remembered_email", formData.email);
          localStorage.setItem("remembered_password", formData.password);
        } else {
          localStorage.removeItem("remembered_email");
          localStorage.removeItem("remembered_password");
        }

        setIsLoading(false);

        console.log('Login successful, notifying auth change...');

        // Notify auth state change - this will trigger the useEffect redirect
        notifyAuthChange();

        console.log('Auth change notified');

        // Fallback redirect in case useEffect doesn't work
        setTimeout(() => {
          console.log('Fallback redirect to dashboard');
          router.replace("/dashboard");
        }, 500);
      } else {
        setIsLoading(false);
        toast.error("Unexpected response. Please try again.");
      }
    } catch (error: any) {
      setIsLoading(false);
      if (error?.response) {
        const status = error.response.status;
        switch (status) {
          case 401:
            toast.error("Invalid credentials. Please check your email and password.");
            break;
          case 403:
            toast.error("Access Forbidden! You don't have the required permissions.");
            break;
          case 404:
            toast.error("Account not found. Please check your credentials or sign up.");
            break;
          default:
            toast.error("Login failed. Please try again.");
            break;
        }
      } else if (error?.message) {
        toast.error("Network error: " + error.message);
      } else {
        toast.error("Something went wrong! Try again later.");
      }
    }
  };

  React.useEffect(() => {
    // Check if user is already logged in
    const unsubscribe = onAuthStateChanged((user) => {
      console.log('Auth state changed:', user);
      if (user) {
        console.log('User detected, redirecting to dashboard...');
        // User is already authenticated, redirect to dashboard
        router.replace("/dashboard");
      }
    });

    return () => unsubscribe();
  }, [router]);

  return (
    <div
        className="relative flex min-h-screen w-full flex-col items-center justify-center bg-cover bg-center p-4"
        style={{ backgroundImage: "url('https://placehold.co/1920x1080.png')" }}
    >
        <div className="absolute inset-0 bg-background/90 z-0" />
       <div className="relative z-10 w-full mx-auto">
            <Card className="shadow-2xl max-w-md mx-auto">
                <CardHeader className="text-center">
                    <Link href="/" className="flex flex-col items-center gap-2 mb-4 group">
                        <Bot className="h-12 w-12 text-primary group-hover:scale-110 transition-transform" />
                        <CardTitle className="text-2xl font-bold group-hover:text-primary transition-colors">Welcome back to SDRCloud.AI</CardTitle>
                    </Link>
                    <CardDescription>Sign in to your account to continue</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleInputChange}
                                className={errors.email ? "border-red-500" : ""}
                                maxLength={254}
                                onKeyDown={(e) => {
                                    if (e.key === " ") {
                                        e.preventDefault();
                                    }
                                }}
                            />
                            {errors.email && (
                                <p className="text-sm text-red-500">{errors.email}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    className={errors.password ? "border-red-500 pr-10" : "pr-10"}
                                    maxLength={16}
                                    onKeyDown={(e) => {
                                        if (e.key === " ") {
                                            e.preventDefault();
                                        }
                                    }}
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </Button>
                            </div>
                            {errors.password && (
                                <p className="text-sm text-red-500">{errors.password}</p>
                            )}
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="remember"
                                    checked={isRememberMe}
                                    onCheckedChange={(checked) => setIsRememberMe(!!checked)}
                                />
                                <Label htmlFor="remember" className="text-sm cursor-pointer">
                                    Remember me
                                </Label>
                            </div>
                            <Link href="/forgot-password" className="text-sm text-primary hover:underline">
                                Forgot password?
                            </Link>
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            size="lg"
                            disabled={isLoading || !formData.email || !formData.password}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                "Sign In"
                            )}
                        </Button>
                    </form>
                </CardContent>
                 <CardFooter className="justify-center">
                    <p className="text-sm text-muted-foreground">
                        Don't have an account?{' '}
                        <Link href="/signup" className="font-semibold text-primary hover:underline">
                            Sign Up
                        </Link>
                    </p>
                </CardFooter>
            </Card>
       </div>
    </div>
  );
}