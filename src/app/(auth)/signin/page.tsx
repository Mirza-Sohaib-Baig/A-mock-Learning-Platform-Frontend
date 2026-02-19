"use client";

import { AuthResponse } from "@/common/enums/role.enum";
import { GoogleIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { httpClient } from "@/config/http-client";
import { generateMenuFromWhoami } from "@/lib/whoami-menu";
import { getDashboardRouteFromWhoami } from "@/lib/whoami-permissions";
import { flattenWhoamiPermissionsToLegacy } from "@/lib/whoami-flatten";
import { useSidebar } from "@/hooks/use-sidebar";
import { useUser } from "@/hooks/use-user";
import { getDefaultRole } from "@/lib/role-utils";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";
import { signinSchema, type SigninFormData } from "./schema";
import { useAuth } from "@/hooks/use-auth";

export default function SigninPage() {
  const router = useRouter();
  const setMenues = useSidebar((state) => state.setMenues);
  const setUser = useUser((state) => state.setUser);
  const { selectedRoleId, setSelectedRoleId } = useSidebar();
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm<SigninFormData>({
    resolver: zodResolver(signinSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Check if user is already authenticated and redirect if so
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem("access_token");
        if (token) {
          // Set the token in axios headers
          httpClient.defaults.headers.common[
            "Authorization"
          ] = `Bearer ${token}`;

          // Check if the token is valid
          const response = await httpClient.get("/auth/whoami");
          const user = response.data.data;

          if (user) {
            // User is authenticated, redirect to appropriate dashboard
            setUser(user);

            // Determine selected role ID
            let finalSelectedRoleId: string | null = selectedRoleId;
            
            // Check if stored role ID is still valid
            if (finalSelectedRoleId) {
              const roleExists = user.roles.some((r: any) => r.id === finalSelectedRoleId);
              if (!roleExists) {
                finalSelectedRoleId = null; // Invalid role, reset
              }
            }
            
            // If no valid selected role, determine default based on priority
            if (!finalSelectedRoleId && user.roles && user.roles.length > 0) {
              const defaultRole = getDefaultRole(user.roles);
              if (defaultRole) {
                finalSelectedRoleId = defaultRole.id;
                setSelectedRoleId(finalSelectedRoleId);
              }
            }

            // Generate menu based on new whoami permissions with selected role
            const dynamicMenu = generateMenuFromWhoami(user, finalSelectedRoleId);
            setMenues(dynamicMenu);

            // Redirect based on dashboard permissions using new whoami structure
            const dashboardRoute = getDashboardRouteFromWhoami(user, finalSelectedRoleId);
            if (dashboardRoute) {
              router.push(dashboardRoute);
            } else {
              // No dashboard permission found, redirect to unauthorized
              router.push("/unauthorized");
            }
          }
        }
      } catch (error) {
        // Token is invalid, remove it and stay on signin page
        localStorage.removeItem("access_token");
        delete httpClient.defaults.headers.common["Authorization"];
        console.log("Token validation failed, staying on signin page");
      }
    };

    // Only check auth if we're not in the middle of a logout process
    const isLoggingOut = sessionStorage.getItem("isLoggingOut");
    if (!isLoggingOut) {
      checkAuth();
    } else {
      // Clear the logout flag
      sessionStorage.removeItem("isLoggingOut");
    }
  }, [router, setUser, setMenues]);

  // const onSubmit = async (data: SigninFormData) => {
  //   try {
  //     const res = await httpClient.post<{ data: AuthResponse }>(
  //       "/auth/login",
  //       data
  //     );
  //     const user = res.data.data;
  //     const loginMessage =
  //       (res as any)?.data?.message || (res as any)?.data?.data?.message;

  //     if (!user) {
  //       toast.error("Invalid username or password");
  //       return;
  //     }

  //     // Validate user data structure
  //     if (!user.userId || !user.roles || !Array.isArray(user.roles)) {
  //       toast.error("Invalid user data received from server");
  //       return;
  //     }

  //     localStorage.setItem("access_token", user.access_token);
  //     // Set default Authorization header for all future axios requests
  //     httpClient.defaults.headers.common[
  //       "Authorization"
  //     ] = `Bearer ${user.access_token}`;

  //     // After login, fetch whoami to get the full permission structure
  //     try {
  //       const whoamiRes = await httpClient.get("/auth/whoami");
  //       const whoamiData = whoamiRes.data.data;

  //       if (whoamiData) {
  //         // Determine selected role ID
  //         let finalSelectedRoleId: string | null = selectedRoleId;
          
  //         // Check if stored role ID is still valid
  //         if (finalSelectedRoleId) {
  //           const roleExists = whoamiData.roles.some((r: any) => r.id === finalSelectedRoleId);
  //           if (!roleExists) {
  //             finalSelectedRoleId = null; // Invalid role, reset
  //           }
  //         }
          
  //         // If no valid selected role, determine default based on priority
  //         if (!finalSelectedRoleId && whoamiData.roles && whoamiData.roles.length > 0) {
  //           const defaultRole = getDefaultRole(whoamiData.roles);
  //           if (defaultRole) {
  //             finalSelectedRoleId = defaultRole.id;
  //             setSelectedRoleId(finalSelectedRoleId);
  //           }
  //         }

  //         // Convert whoami structure to AuthUser for setUser (needs image and access_token)
  //         const authUser = {
  //           userId: whoamiData.userId,
  //           email: whoamiData.email,
  //           username: whoamiData.username,
  //           image: user.image || "", // Use image from login response
  //           roles: whoamiData.roles.map((r: any) => r.name),
  //           // Keep legacy flat permissions populated so existing guards work
  //           permissions: flattenWhoamiPermissionsToLegacy(whoamiData),
  //           access_token: user.access_token, // Use access_token from login response
  //           userOrganizations: whoamiData.userOrganizations,
  //         };

  //         setUser(authUser);
  //         toast.success(loginMessage || "Login successful");

  //         // Generate menu based on new whoami permissions with selected role
  //         const dynamicMenu = generateMenuFromWhoami(whoamiData, finalSelectedRoleId);
  //         setMenues(dynamicMenu);

  //         // Redirect based on dashboard permissions using new whoami structure
  //         const dashboardRoute = getDashboardRouteFromWhoami(whoamiData, finalSelectedRoleId);
  //         if (dashboardRoute) {
  //           router.push(dashboardRoute);
  //         } else {
  //           // No dashboard permission found, redirect to unauthorized
  //           router.push("/unauthorized");
  //         }
  //       } else {
  //         // Fallback if whoami fails
  //         setUser(user);
  //         toast.success(loginMessage || "Login successful");
  //         router.push("/home");
  //       }
  //     } catch (whoamiError) {
  //       // If whoami fails, fallback to old structure
  //       console.error("Failed to fetch whoami after login:", whoamiError);
  //       setUser(user);
  //       toast.success(loginMessage || "Login successful");
  //       router.push("/home");
  //     }
  //   } catch (error: any) {
  //     console.error("Login error:", error);

  //     const apiMessage =
  //       error?.response?.data?.message ||
  //       error?.response?.data?.error?.message ||
  //       error?.response?.data?.data?.message;

  //     if (error?.response?.status === 401) {
  //       toast.error(apiMessage || "Invalid email or password");
  //     } else if (error?.response?.status === 403) {
  //       toast.error(apiMessage || "Account is disabled or suspended");
  //     } else if (error?.response?.status === 429) {
  //       toast.error(apiMessage || "Too many login attempts. Please try again later.");
  //     } else {
  //       toast.error(apiMessage || "Login failed. Please try again.");
  //     }
  //   }
  // };


const { setCachedWhoami } = useAuth();
const onSubmit = async (data: SigninFormData) => {
    try {
      const res = await httpClient.post<{ data: AuthResponse }>(
        "/auth/login",
        data
      );
      const user = res.data.data;
      const loginMessage =
        (res as any)?.data?.message || (res as any)?.data?.data?.message;

      if (!user) {
        toast.error("Invalid username or password");
        return;
      }

      // Validate user data structure
      if (!user.userId || !user.roles || !Array.isArray(user.roles)) {
        toast.error("Invalid user data received from server");
        return;
      }

      // Clear any stale state before setting new auth
      setSelectedRoleId(null); // Clear old role selection
      
      localStorage.setItem("access_token", user.access_token);
      // Set default Authorization header for all future axios requests
      httpClient.defaults.headers.common[
        "Authorization"
      ] = `Bearer ${user.access_token}`;

      // After login, fetch whoami to get the full permission structure
      try {
        const whoamiRes = await httpClient.get("/auth/whoami");
        const whoamiData = whoamiRes.data.data;

        if (whoamiData) {
          // Determine default role based on priority
          let finalSelectedRoleId: string | null = null;
          if (whoamiData.roles && whoamiData.roles.length > 0) {
            const defaultRole = getDefaultRole(whoamiData.roles);
            if (defaultRole) {
              finalSelectedRoleId = defaultRole.id;
              setSelectedRoleId(finalSelectedRoleId);
            }
          }

          // Cache whoami so dashboard doesn't call it again
          setCachedWhoami(user.access_token, whoamiData, user.image || "");

          // Convert whoami structure to AuthUser for setUser (needs image and access_token)
          const authUser = {
            userId: whoamiData.userId,
            email: whoamiData.email,
            username: whoamiData.username,
            image: user.image || "", // Use image from login response
            roles: whoamiData.roles.map((r: any) => r.name),
            // Keep legacy flat permissions populated so existing guards work
            permissions: flattenWhoamiPermissionsToLegacy(whoamiData),
            access_token: user.access_token, // Use access_token from login response
            userOrganizations: whoamiData.userOrganizations,
          };

          setUser(authUser);
          toast.success(loginMessage || "Login successful");

          // Generate menu based on new whoami permissions with selected role
          const dynamicMenu = generateMenuFromWhoami(whoamiData, finalSelectedRoleId);
          setMenues(dynamicMenu);

          // Redirect based on dashboard permissions using new whoami structure
          const dashboardRoute = getDashboardRouteFromWhoami(whoamiData, finalSelectedRoleId);
          if (dashboardRoute) {
            router.push(dashboardRoute);
          } else {
            // No dashboard permission found, redirect to unauthorized
            router.push("/unauthorized");
          }
        } else {
          // Fallback if whoami fails
          setUser(user);
          toast.success(loginMessage || "Login successful");
          router.push("/home");
        }
      } catch (whoamiError) {
        // If whoami fails, fallback to old structure
        console.error("Failed to fetch whoami after login:", whoamiError);
        setUser(user);
        toast.success(loginMessage || "Login successful");
        router.push("/home");
      }
    } catch (error: any) {
      console.error("Login error:", error);

      const apiMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error?.message ||
        error?.response?.data?.data?.message;

      if (error?.response?.status === 401) {
        toast.error(apiMessage || "Invalid email or password");
      } else if (error?.response?.status === 403) {
        toast.error(apiMessage || "Account is disabled or suspended");
      } else if (error?.response?.status === 429) {
        toast.error(apiMessage || "Too many login attempts. Please try again later.");
      } else {
        toast.error(apiMessage || "Login failed. Please try again.");
      }
    }
  };

  const handleGoogleSignin = (e: React.MouseEvent) => {
    // Feature coming soon - prevent default action
    e.preventDefault();
    e.stopPropagation();
    console.log("Google signin - coming soon");
  };

  return (
    <div className="w-full space-y-8">
      {/* Logo */}
      <div className="mb-16">
        <Image
          src="https://api.builder.io/api/v1/image/assets/TEMP/7e0f28714a4f226cd8ce06349c629b679391cadb?width=392"
          alt="Stellar Learn Logo"
          width={196}
          height={39}
          className="w-[196px] h-[39px]"
        />
      </div>

      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-[31px] font-semibold text-black dark:text-foreground leading-[36px]">
          Sign in
        </h1>
        <p className="text-[13px] font-medium text-[#666] dark:text-muted-foreground leading-[19px]">
          Handled by Auth0
        </p>
      </div>

      {/* Form */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <div className="relative">
                    <Input
                      placeholder="Email"
                      {...field}
                      className="h-[37px] border border-[#E4E4E4] dark:border-border rounded-[5.732px] px-5 text-[14px] placeholder:text-[#9F9F9F] dark:placeholder:text-muted-foreground bg-white dark:bg-input text-foreground"
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Password"
                      {...field}
                      className="h-[37px] border border-[#E4E4E4] dark:border-border rounded-[5.732px] px-5 pr-10 text-[14px] placeholder:text-[#9F9F9F] dark:placeholder:text-muted-foreground bg-white dark:bg-input text-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9F9F9F] dark:text-muted-foreground hover:text-gray-700 dark:hover:text-foreground transition-colors"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="w-full h-[37px] bg-[#155BE9] hover:bg-[#155BE9]/90 text-white rounded-[5.732px] text-[14px] font-medium"
          >
            Login
          </Button>
        </form>
      </Form>

      {/* Register Link */}
      {/* <p className="text-[12px] leading-[19px]">
        <span className="text-[#666] dark:text-muted-foreground font-normal">
          Don&apos;t have account?{" "}
        </span>
        <Link href="/signup" className="text-[#0C5FED] dark:text-primary font-bold">
          Register Now
        </Link>
      </p> */}

      {/* Divider */}
      {/* <div className="flex items-center space-x-4">
        <div className="flex-1 h-px bg-[#E4E4E4] dark:bg-border"></div>
        <span className="text-[14px] text-[#666] dark:text-muted-foreground font-medium">Or</span>
        <div className="flex-1 h-px bg-[#E4E4E4] dark:bg-border"></div>
      </div> */}

      {/* Google Sign-in */}
      {/* <Tooltip delayDuration={300}>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="outline"
            onClick={handleGoogleSignin}
            className="w-full h-[37px] border border-[#E4E4E4] dark:border-border bg-gray-100 dark:bg-muted hover:bg-gray-100 dark:hover:bg-muted rounded-[5.732px] text-[14px] font-medium text-[#999] dark:text-muted-foreground cursor-not-allowed opacity-60"
          >
            <div className="flex items-center justify-center space-x-3">
              <GoogleIcon size={28} className="w-7 h-7" />
              <span>Continue with Google</span>
            </div>
          </Button>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          className="bg-gray-900 text-white text-sm px-3 py-2 z-50"
        >
          <p>This feature is coming soon!</p>
        </TooltipContent>
      </Tooltip> */}

      {/* Powered by */}
      <div className="flex items-center justify-center space-x-2 pt-8">
        <Image
          src="https://api.builder.io/api/v1/image/assets/TEMP/89aa96840342963cbeed4d68360a230650c99177?width=59"
          alt="Nebula Academy Logo"
          width={29}
          height={19}
          className="w-[29px] h-[19px]"
        />
        <span className="text-[14px] text-[#A7A7A7] dark:text-muted-foreground font-medium">
          Powered by Nebula Academy
        </span>
      </div>
    </div>
  );
}
