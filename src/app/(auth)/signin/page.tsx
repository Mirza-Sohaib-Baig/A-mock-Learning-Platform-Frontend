"use client";

import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { GoogleIcon } from "@/components/icons";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const formSchema = z.object({
  username: z.string().min(1, {
    message: "Username is required.",
  }),
  password: z.string().min(1, {
    message: "Password is required.",
  }),
});

type FormData = z.infer<typeof formSchema>;

const user = {
  name: "testuser",
  password: "password",
};

export default function SigninPage() {
  const router = useRouter();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit = (data: FormData) => {
    console.log(data);
    if (data.username !== user.name || data.password !== user.password) {
      console.log("Showing error toast");
      toast.error("Invalid username or password", {
        duration: 4000,
        position: "top-center",
      });
    } else {
      toast.success("Login successful, redirecting to home", {
        duration: 4000,
        position: "top-center",
      });
      router.push("/home");
    }
  };

  const handleGoogleSignin = () => {
    console.log("Google signin");
    toast.success("Google signin clicked!");
    // Handle Google authentication
  };

  return (
    <div className="w-full max-w-[375px] mx-auto space-y-8">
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
        <h1 className="text-[31px] font-semibold text-black leading-[36px]">
          Sign in
        </h1>
        <p className="text-[13px] font-medium text-[#666] leading-[19px]">
          Handled by Auth0
        </p>
      </div>

      {/* Form */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <div className="relative">
                    <Input
                      placeholder="Username"
                      {...field}
                      className="h-[37px] border border-[#E4E4E4] rounded-[5.732px] px-5 text-[14px] placeholder:text-[#9F9F9F] bg-white"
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
                      type="password"
                      placeholder="Password"
                      {...field}
                      className="h-[37px] border border-[#E4E4E4] rounded-[5.732px] px-5 text-[14px] placeholder:text-[#9F9F9F] bg-white"
                    />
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
      <p className="text-[12px] leading-[19px]">
        <span className="text-[#666] font-normal">
          Don&apos;t have account?{" "}
        </span>
        <Link href="/signup" className="text-[#0C5FED] font-bold">
          Register Now
        </Link>
      </p>

      {/* Divider */}
      <div className="flex items-center space-x-4">
        <div className="flex-1 h-px bg-[#E4E4E4]"></div>
        <span className="text-[14px] text-[#666] font-medium">Or</span>
        <div className="flex-1 h-px bg-[#E4E4E4]"></div>
      </div>

      {/* Google Sign-in */}
      <Button
        type="button"
        variant="outline"
        onClick={handleGoogleSignin}
        className="w-full h-[37px] border border-[#E4E4E4] bg-white hover:bg-gray-50 rounded-[5.732px] text-[14px] font-medium text-[#666]"
      >
        <div className="flex items-center justify-center space-x-3">
          <GoogleIcon size={28} className="w-7 h-7" />
          <span>Continue with Google</span>
        </div>
      </Button>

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
  );
}
