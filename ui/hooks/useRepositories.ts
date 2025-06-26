import { useSession } from "@/lib/auth-client";
import { useEffect, useState } from "react";

export function useRepositories() {
  const { data: session } = useSession();
  const [repositories, setRepositories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRepositories() {
      if (!session?.user) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        // For now, get repositories for the user without organization filtering
        // Later we can add organization context back
        const response = await fetch("/api/repositories/user");

        if (!response.ok) {
          throw new Error("Failed to fetch repositories");
        }

        const data = await response.json();
        setRepositories(data.repositories || []);
      } catch (err) {
        console.error("Error fetching repositories:", err);
        setError(
          err instanceof Error ? err.message : "Failed to fetch repositories"
        );
      } finally {
        setIsLoading(false);
      }
    }

    fetchRepositories();
  }, [session?.user]);

  return { repositories, isLoading, error };
}
