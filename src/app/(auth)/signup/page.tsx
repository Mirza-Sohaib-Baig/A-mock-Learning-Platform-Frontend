'use client';
import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { SignupFormData, signupSchema } from "./schema";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useSignup } from "@/hooks/use-signup";
import { httpClient } from "@/config/http-client";
import { useUser } from "@/hooks/use-user";
import { toast } from "sonner";
import { useSidebar } from "@/hooks/use-sidebar";
import { userMenues } from "@/constants/menues";

export default function SignupPage() {
  const router = useRouter();
  const signupMutation = useSignup();
  const setUser = useUser((state) => state.setUser);
  const setMenues = useSidebar((state) => state.setMenues);
  const form = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      username: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = (data: SignupFormData) => {
    const payload = {
      fullName: data.fullName,
      firstName: data.fullName.split(" ")[0],
      lastName: data.fullName.split(" ").slice(1).join(" "),
      username: data.username,
      email: data.email,
      password: data.password,
    }
    
    signupMutation.mutate(payload, {
      onSuccess: (res) => {
        console.log(res);
        const user = res.data;
        localStorage.setItem("access_token", user.access_token);
        // Set default Authorization header for all future axios requests
        httpClient.defaults.headers.common["Authorization"] = `Bearer ${user.access_token}`;
        setUser(user)
        if (!user) {
          toast.error("Something went wrong");
        } else {
          toast.success("Signup successful");
          setUser(user);
          setMenues(userMenues);
          router.push("/signup/onboarding");
        }
      },
      onError: (error) => {
        console.error(error);
      },
    });
  };

  return (
    <div className="h-full">
      <div className="flex items-center flex-col justify-center h-full">
        <div className="flex flex-col gap-2 w-full max-w-[385px]">
          <Image
            src="/images/signup-logo.png"
            alt="Signup"
            width={171}
            height={46}
            className="mb-5"
          />
          <h1 className="text-3xl font-semibold">Create an account</h1>
          <p className="text-sm font-medium text-gray-500 mb-4">
            Welcome to Stellar technology
          </p>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Enter your full name"
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Enter your email"
                        className="w-full"
                        type="email"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Enter your username"
                        className="w-full"  
                      />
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
                      <Input
                        {...field}
                        placeholder="Enter your password"
                        className="w-full"
                        type="password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Confirm your password"
                        className="w-full"
                        type="password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" size="lg" className="w-full rounded-md">
                Sign up
              </Button>
            </form>
          </Form>
        </div>
        {/* Powered by */}
        <div className="flex items-center justify-center space-x-2 pt-8">
          <Image
            src="https://api.builder.io/api/v1/image/assets/TEMP/89aa96840342963cbeed4d68360a230650c99177?width=59"
            alt="Nebula Academy Logo"
            width={29}
            height={19}
            className="w-[29px] h-[19px]"
          />
          <span className="text-[14px] text-[#A7A7A7] font-medium">
            Powered by Nebula Academy
          </span>
        </div>
      </div>
    </div>
  );
}
