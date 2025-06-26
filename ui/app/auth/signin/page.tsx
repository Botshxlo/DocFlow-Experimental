"use client";

import { Loader } from "@/components/custom/loader";
import { LoginForm } from "@/components/login-form";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function SignInPage() {
  const router = useRouter();

  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session?.user) {
      // router.push("/auth/signin");
    } else {
      router.push("/dashboard");
    }
  }, [session, isPending, router]);

  if (isPending || !session?.user) {
    <div className="flex items-center justify-center h-screen">
      <Loader />;
    </div>;
  }

  return (
    <div className="bg-background flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="w-full max-w-sm">
        <LoginForm />
      </div>
    </div>
  );
}
