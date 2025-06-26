"use client";

import { Loader } from "@/components/custom/Loader";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const router = useRouter();

  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/auth/signin");
    } else {
      router.push("/dashboard");
    }
  }, [session, isPending, router]);

  return (
    <div className="flex items-center justify-center h-screen">
      <Loader />
    </div>
  );
}
