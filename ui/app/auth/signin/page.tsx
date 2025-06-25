"use client";

import SignIn from "@/components/SignIn";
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

  return <>{!isPending && !session?.user ? <SignIn /> : <></>}</>;
}
