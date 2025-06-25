import React, { useState, useEffect } from 'react';
import { signIn, useSession, organization } from '@/lib/auth-client';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  CheckCircle2, 
  Loader2, 
  Github,
  Copy,
  ChevronDown
} from 'lucide-react';
import { toast } from "sonner";
import { Account } from '@/lib/generated-db';

export default function OnboardingFlow() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // All state hooks at the top
  const [currentStep, setCurrentStep] = useState(1);
  const [companyName, setCompanyName] = useState('');
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubUser, setGithubUser] = useState(null);
  const [repoName, setRepoName] = useState('');
  const [isCreatingRepo, setIsCreatingRepo] = useState(false);
  const [isCreatingOrg, setIsCreatingOrg] = useState(false);
  const [createdRepo, setCreatedRepo] = useState(null);
  const [createdOrg, setCreatedOrg] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [checkingGitHub, setCheckingGitHub] = useState(true);

  // Fixed template - always use shuding/nextra-docs-template
  const TEMPLATE_REPO = 'shuding/nextra-docs-template';

  // Check for step parameter from URL
  useEffect(() => {
    const stepParam = searchParams.get('step');
    const connectedParam = searchParams.get('connected');
    const companyParam = searchParams.get('company');
    
    if (stepParam) {
      setCurrentStep(parseInt(stepParam));
    }
    
    if (connectedParam === 'true') {
      setGithubConnected(true);
    }

    if (companyParam) {
      setCompanyName(decodeURIComponent(companyParam));
    }
  }, [searchParams]);

  // Check GitHub connection status
  useEffect(() => {
    const checkGitHubConnection = async () => {
      try {
        const response = await fetch('/api/debug/session');
        const data = await response.json();
        
        if (data.githubTokenAvailable && data.accounts.length > 0) {
          const githubAccount = data.accounts.find((account: Account) => account.providerId === 'github');
          if (githubAccount) {
            setGithubConnected(true);
            setGithubUser({
              login: data.user.name || 'user',
              name: data.user.name,
              avatar_url: data.user.image
            });
          }
        }
      } catch (error) {
        console.error('Error checking GitHub connection:', error);
        toast.error('Error checking GitHub connection');
      } finally {
        setCheckingGitHub(false);
      }
    };

    if (session?.user) {
      checkGitHubConnection();
    }
  }, [session]);

  // Auto-generate repo name from company name
  useEffect(() => {
    if (companyName && !repoName) {
      const slugified = companyName.toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
      setRepoName(`${slugified}-docs`);
    }
  }, [companyName, repoName]);

  // Navigation handler
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push('/auth/signin');
    }
  }, [session, isPending, router]);

  const createOrganization = async (name: string) => {
    try {
      const slug = name.toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

      // Use Better Auth organization.create method
      const result = await organization.create({
        name: name,
        slug: slug,
      });

      return result;
    } catch (error) {
      console.error('Organization creation error:', error);
      throw error;
    }
  };

  const handleCompanyNext = async () => {
    if (!companyName.trim()) return;

    setIsCreatingOrg(true);
    try {
      // Create organization using Better Auth
      const org = await createOrganization(companyName);
      setCreatedOrg(org);
      
      // Set as active organization
      await organization.setActive({
        organizationId: org.id,
      });
      
      toast.success('Organization created successfully!');

      // Determine next step based on GitHub connection
      if (githubConnected) {
        setCurrentStep(3);
      } else {
        setCurrentStep(2);
      }
    } catch (error: any) {
      if (error.message?.includes('slug already exists') || error.message?.includes('already taken')) {
        toast.error('Organization name already exists. Please choose a different name.');
      } else {
        toast.error('Failed to create organization');
      }
      console.error('Organization creation error:', error);
    } finally {
      setIsCreatingOrg(false);
    }
  };

  const handleGithubConnect = async () => {
    setIsLoading(true);
    try {
      // Preserve current state in URL
      const currentState = {
        step: githubConnected ? '3' : '2',
        company: encodeURIComponent(companyName),
        connected: 'true'
      };
      
      const callbackURL = `/onboarding?${new URLSearchParams(currentState).toString()}`;
      
      await signIn.social({
        provider: 'github',
        callbackURL: callbackURL
      });
    } catch (error) {
      console.error('GitHub connection error:', error);
      toast.error('GitHub connection failed');
      setIsLoading(false);
    }
  };

  const handleCreateRepo = async () => {
    setIsCreatingRepo(true);
    try {
      const response = await fetch('/api/github/fork-repo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          templateRepo: TEMPLATE_REPO,
          newRepoName: repoName,
          description: `Documentation site for ${companyName}`,
          organizationId: createdOrg?.id,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        toast.error('Failed to create repository');
        throw new Error(error.error || 'Failed to create repository');
      }

      const result = await response.json();
      
      setCreatedRepo({
        name: result.repository.name,
        fullName: result.repository.fullName,
        url: result.repository.url,
        cloneUrl: result.repository.cloneUrl,
        defaultBranch: result.repository.defaultBranch,
      });
      
      setGithubUser({
        login: result.user.login,
        name: result.user.name,
        avatar_url: result.user.avatarUrl,
      });

      toast.success('Documentation repository created successfully!');
      setCurrentStep(4);
    } catch (error) {
      console.error('Repository creation error:', error);
      toast.error('Repository creation failed');
    }
    setIsCreatingRepo(false);
  };

  const handleFinish = () => {
    // Navigate to dashboard with organization context
    router.push(`/dashboard?org=${createdOrg?.slug || 'default'}`);
  };

  // Show loading state
  if (isPending || checkingGitHub) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-600">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-lg">Loading...</span>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-lg mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-8">
          <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center mb-6">
            <div className="w-6 h-6 bg-white rounded-md"></div>
          </div>
          <h2 className="text-xl font-semibold leading-7 text-zinc-950 dark:text-white">
            Hello, {session.user.name?.split(' ')[0] || 'there'}
          </h2>
          <h3 className="leading-6 text-zinc-950/70 dark:text-white/70">
            Let's set up your first documentation deployment
          </h3>
        </div>

        {/* Step 1: Company Setup */}
        {currentStep === 1 && (
          <div className="space-y-3">
            <div>
              <label htmlFor="company" className="block text-sm font-medium text-slate-700 mb-2">
                Organization Name
              </label>
              <input
                id="company"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Acme Corp"
                className="w-full px-3 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            <button
              onClick={handleCompanyNext}
              disabled={!companyName.trim() || isCreatingOrg}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isCreatingOrg ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating organization...
                </div>
              ) : (
                'Continue'
              )}
            </button>
          </div>
        )}

        {/* Step 2: GitHub Sign In */}
        {currentStep === 2 && (
          <div className="space-y-3 -pt-3">
            <div className="border border-slate-200 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900 mb-1">1. Sign in with GitHub</h3>
                  <p className="text-sm text-slate-600">To get started, log in with your GitHub account</p>
                </div>
              </div>
              
              <button
                onClick={handleGithubConnect}
                disabled={isLoading}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-lg transition-colors mt-4 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Github className="w-5 h-5" />
                    Login with GitHub
                  </>
                )}
              </button>

              <button className="w-full text-slate-600 text-sm mt-3 flex items-center justify-center gap-1 hover:text-slate-800">
                Don't want to authorize GitHub OAuth?
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50">
              <h3 className="font-medium text-slate-500 mb-1">2. Create documentation repo</h3>
              <p className="text-sm text-slate-500">Your documentation content will be managed through this repo</p>
            </div>

            <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50">
              <h3 className="font-medium text-zinc-950/70 dark:text-white/70 mb-1">3. Make an update</h3>
              <p className="text-zinc-950/70 dark:text-white/70 text-sm">Clone the repo by running the following in your terminal</p>
            </div>
          </div>
        )}

        {/* Step 3: Create Repo */}
        {currentStep === 3 && (
          <div className="space-y-3">
            <div className="border border-slate-200 rounded-2xl p-4">
              <div className="flex justify-between">
                <div className='flex flex-col gap-1.5 w-full'>
                  <div className='flex justify-between relative font-semibold text-sm'>
                    <h3 className="font-semibold text-slate-900 mb-1">1. Sign in with GitHub</h3>
                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                  </div>
                  <p className="text-sm text-slate-600">To get started, log in with your GitHub account</p>
                </div>
              </div>
            </div>

            <div className="border border-slate-900 rounded-2xl p-4">
              <h3 className="font-semibold text-slate-900 mb-1">2. Create documentation repo</h3>
              <p className="text-sm text-slate-600 mb-4">Your documentation content will be managed through this repo</p>
              
              {createdOrg && (
                <div className="mb-4 p-3 bg-emerald-50 rounded-lg">
                  <p className="text-sm text-emerald-700">
                    <CheckCircle2 className="w-4 h-4 inline mr-2" />
                    Organization "{createdOrg.name}" created successfully
                  </p>
                </div>
              )}
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Repository Name
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">{githubUser?.login || 'username'}/</span>
                  <input
                    type="text"
                    value={repoName}
                    onChange={(e) => setRepoName(e.target.value)}
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
              </div>

              <button
                onClick={handleCreateRepo}
                disabled={isCreatingRepo || !repoName.trim()}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isCreatingRepo ? (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Creating repository...
                  </div>
                ) : (
                  'Next'
                )}
              </button>
            </div>

            <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50">
              <h3 className="font-medium text-slate-500 mb-1">3. Make an update</h3>
              <p className="text-sm text-slate-500">Clone the repo by running the following in your terminal</p>
            </div>
          </div>
        )}

        {/* Step 4: Final Instructions */}
        {currentStep === 4 && createdRepo && (
          <div className="space-y-3">
            <div className="border border-slate-200 rounded-2xl p-4">
              <div className="flex justify-between">
                <div className='flex flex-col gap-1.5 w-full'>
                  <div className='flex justify-between relative font-semibold text-sm'>
                    <h3 className="font-semibold text-slate-900 mb-1">1. Sign in with GitHub</h3>
                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                  </div>
                  <p className="text-sm text-slate-600">To get started, log in with your GitHub account</p>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-2xl p-4">
              <div className="flex justify-between">
                <div className='flex flex-col gap-1.5 w-full'>
                  <div className='flex justify-between relative font-semibold text-sm'>
                    <h3 className="font-semibold text-slate-900 mb-1">2. Create documentation repo</h3>
                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                  </div>
                  <p className="text-sm text-slate-600">Your documentation content will be managed through this repo</p>
                </div>
              </div>
            </div>

            <div className="border border-slate-900 rounded-2xl p-4">
              <h3 className="font-semibold text-slate-900 mb-1">3. Make an update</h3>
              <p className="text-sm text-slate-600 mb-4">Clone the repo by running the following in your terminal</p>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-sm text-slate-900 mb-2">Clone repo</h4>
                  <div className="rounded-xl ring-1 p-3 flex items-center justify-between ring-zinc-200 dark:ring-white/10">
                    <code className="text-sm font-mono text-slate-800">
                      git clone {createdRepo.cloneUrl}
                    </code>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(`git clone ${createdRepo.cloneUrl}`);
                        toast.success('Copied to clipboard!');
                      }}
                      className="p-1 hover:bg-slate-200 rounded"
                    >
                      <Copy className="w-4 h-4 text-slate-600" />
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-sm text-slate-900 mb-2">Make an update and push your changes</h4>
                  <div className="rounded-xl ring-1 p-3 flex items-center justify-between ring-zinc-200 dark:ring-white/10">
                    <code className="text-sm font-mono text-slate-800">
                      git add . && git commit -m "Hello World" && git push
                    </code>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText('git add . && git commit -m "Hello World" && git push');
                        toast.success('Copied to clipboard!');
                      }}
                      className="p-0 hover:bg-slate-200 rounded"
                    >
                      <Copy className="w-4 h-4 text-slate-600" />
                    </button>
                  </div>
                </div>
              </div>

              <button
                onClick={handleFinish}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-lg transition-colors mt-6"
              >
                Go to dashboard
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-sm text-slate-500">
            Need help? <a href="#" className="text-emerald-600 hover:text-emerald-700">Contact support</a>
          </p>
        </div>
      </div>
    </div>
  );
}