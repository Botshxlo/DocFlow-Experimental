"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Github,
  CheckCircle2,
  ExternalLink,
  Settings,
  Shield,
  Zap,
  AlertCircle,
  Loader2,
  GithubIcon,
  ChevronRight,
} from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useSearchParams } from "next/navigation";
import { toast, Toaster } from "sonner";

interface GitHubInstallation {
  id: number;
  account: {
    login: string;
    avatar_url: string;
    type: string;
  };
  access_level: string;
  repository_selection: string;
  created_at: string;
}

export default function GitHubAppInstall() {
  const { data: session } = useSession();
  const [isInstalling, setIsInstalling] = useState(false);

  const githubInstallations = useQuery(api.installations.getByOrganization, {
    organizationId: session?.session.activeOrganizationId || "",
  });

  const isLoadingInstallations = githubInstallations === undefined;

  const handleInstallApp = async () => {
    setIsInstalling(true);
    try {
      window.location.href = "/api/github/install-app";
    } catch (error) {
      console.error("Failed to initiate installation:", error);
      setIsInstalling(false);
    }
  };

  const searchParams = useSearchParams();

  useEffect(() => {
    const feedback = searchParams.get("feedback");
    const reason = searchParams.get("reason");

    if (feedback === "success") {
      const successMessage = "GitHub App installed successfully.";
      toast.success(successMessage);
      console.log(successMessage);
    } else if (feedback === "failure") {
      const reasonMessageMap: Record<string, string> = {
        "invalid-state": "Invalid installation link or state.",
        "mutation-failed": "Failed to save installation to database.",
        exception: "Unexpected error occurred.",
      };
      const errorMessage = `"GitHub App installation failed: "${
        reasonMessageMap[reason || ""]
      }`;
      console.error(errorMessage);
      toast.error(errorMessage);
    }
  }, [searchParams]);

  return (
    <div className="relative mt-[60px] max-lg:pb-[72px] lg:mt-0 lg:rounded-2xl bg-white dark:bg-zinc-950 min-h-full max-h-full h-full overflow-y-auto px-6 lg:px-12 pt-8 mb-6 ">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col divide-y divide-zinc-950/5 dark:divide-white/5 pb-24">
          <div className="flex flex-col md:flex-row md:items-center pb-6 gap-4">
            <div className="flex flex-col gap-1 flex-1">
              <div className="flex-1">
                <h2 className="inline-block mr-2 text-lg font-medium leading-7 text-zinc-800 dark:text-white">
                  GitHub App
                </h2>
              </div>
              <span className="text-sm text-zinc-950/50 dark:text-white/50">
                Install the DocFlow GitHub App to enable automatic updates
              </span>
            </div>
          </div>

          <div className="py-8 grid grid-cols-1 sm:grid-cols-8 gap-x-12 gap-y-4">
            <div className="col-span-3 flex flex-col gap-1">
              <div className="flex flex-wrap gap-2">
                <h1 className="text-zinc-950/90 dark:text-white/90">
                  Enable auto updates
                </h1>
              </div>
              <h2 className="text-zinc-950/50 dark:text-white/50 text-sm">
                Your active GitHub App connections
              </h2>
            </div>

            <div className="col-span-5">
              <div className="flex flex-col gap-4 rounded-2xl pb-4 text-sm">
                <div className="flex-none">
                  <div className="text-sm text-zinc-950 dark:text-white flex items-center gap-2">
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-2">
                        Configure GitHub App
                      </div>
                    </div>
                  </div>
                  <div className="mt-1 w-11/12">
                    <div className="text-sm text-zinc-950/50 dark:text-white/50">
                      {githubInstallations?.length ? (
                        <>
                          GitHub App installed successfully to{" "}
                          <span className="font-medium">
                            {githubInstallations[0].githubAccountLogin}
                          </span>
                          . Ready to sync documentation.
                        </>
                      ) : (
                        "No GitHub App installations found for this organization."
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <div className="flex items-center gap-2">
                    <a
                      target="_blank"
                      className="flex"
                      tabIndex={-1}
                      href="/api/github/install-app"
                    >
                      <button
                        onClick={handleInstallApp}
                        className="hover:cursor-pointer text-sm gap-0.5 inline-flex items-center justify-center rounded-[10px] disabled:pointer-events-none select-none border border-transparent bg-zinc-950/90 hover:bg-zinc-950/80 ring-zinc-950/10 dark:bg-white dark:hover:bg-white/90 text-white/90 px-2 min-w-[36px] h-9 dark:text-zinc-950 w-full"
                      >
                        <GithubIcon className="w-4 h-4" />
                        <div className="px-1">Add to new organization</div>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </a>
                  </div>

                  <div className="mt-8">
                    <div className="flex flex-col gap-4 rounded-2xl pb-4 text-sm">
                      <div className="flex-none">
                        <div className="text-sm text-zinc-950 dark:text-white flex items-center gap-2">
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                              App installations
                            </div>
                          </div>
                        </div>
                        <div className="mt-1 w-11/12 text-sm text-zinc-950/50 dark:text-white/50" />
                      </div>

                      <div className="flex flex-col -mt-6 xl:-mt-2 gap-2">
                        {githubInstallations?.map((installation) => (
                          <div
                            key={installation._id}
                            className="rounded-2xl border border-zinc-950/10 dark:border-white/10 p-4 gap-2 relative"
                          >
                            <div className="flex items-center">
                              <div className="bg-zinc-950/5 dark:bg-white/5 rounded-full p-3">
                                <Github className="h-4 w-4 text-gray-800 dark:text-gray-300" />
                              </div>
                              <div className="ml-3 flex-1">
                                <h4 className="text-zinc-950/90 dark:text-white/90 font-medium leading-5 truncate">
                                  {installation.githubAccountLogin}
                                </h4>
                                <div className="text-gray-600 dark:text-white/50 flex items-center gap-2 font-light text-xs flex-wrap">
                                  Access Level
                                  <ul className="flex gap-1 text-[#52525C] font-mono leading-none font-medium flex-wrap">
                                    <li className="bg-[#F4F4F5] rounded-md dark:bg-white/5 dark:text-white/50  py-1.5 flex items-center justify-center px-1.5">
                                      {installation.repositorySelection.toUpperCase()}
                                    </li>
                                  </ul>
                                </div>
                              </div>
                              <a target="_blank" href="/api/github/install-app">
                                <div className="bg-[#F4F4F5] dark:bg-white/5 p-2 rounded-lg">
                                  <Settings className="h-3 w-3 text-gray-600 hover:text-gray-900 dark:text-white/50 dark:hover:text-white cursor-pointer stroke-[3]" />
                                </div>
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Toaster />
    </div>
  );
}
