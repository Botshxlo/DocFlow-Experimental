"use client";

import { Loader } from "@/components/custom/loader";
import MintlifyDashboard from "@/components/custom/mintlify-dashboard";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { data: session, isPending } = useSession();

  const router = useRouter();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/auth/signin");
    }
  }, [session, isPending, router]);

  if (isPending || !session?.user) {
    <div className="flex items-center justify-center h-screen">
      <Loader />;
    </div>;
  }

  return <MintlifyDashboard />;
}
