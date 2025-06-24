import React, { useState } from 'react';
import { useSession } from '@/lib/auth-client';
import { useRouter } from 'next/navigation';
import { 
  CheckCircle2, 
  GitBranch, 
  Loader2, 
  ArrowRight,
  Github,
  Settings,
  Rocket,
  Zap,
  Building2
} from 'lucide-react';

export default function OnboardingPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [companyName, setCompanyName] = useState('');
  const [selectedRepo, setSelectedRepo] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Mock repositories (we'll replace with real GitHub API later)
  const mockRepos = [
    { name: 'my-docs', fullName: 'user/my-docs', description: 'Documentation website' },
    { name: 'product-docs', fullName: 'user/product-docs', description: 'Product documentation' },
    { name: 'api-docs', fullName: 'user/api-docs', description: 'API reference documentation' },
  ];

  if (isPending) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-600">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-lg">Loading...</span>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    router.push('/signin');
    return null;
  }

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleFinish = () => {
    router.push('/dashboard');
  };

  const steps = [
    { number: 1, title: 'Welcome', icon: CheckCircle2, completed: true },
    { number: 2, title: 'Company Setup', icon: Building2, completed: currentStep > 2 },
    { number: 3, title: 'Connect Repository', icon: Github, completed: currentStep > 3 },
    { number: 4, title: 'Ready to Deploy', icon: Rocket, completed: currentStep > 4 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Get Started with DocsDeploy</h1>
              <p className="text-slate-600 text-sm">Let's set up your first documentation deployment</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  step.completed || currentStep === step.number
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-white border-slate-300 text-slate-400'
                }`}>
                  {step.completed ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-24 h-0.5 ml-2 ${
                    step.completed ? 'bg-blue-600' : 'bg-slate-300'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2">
            {steps.map((step) => (
              <div key={step.number} className="text-center">
                <p className={`text-sm font-medium ${
                  step.completed || currentStep === step.number
                    ? 'text-slate-900'
                    : 'text-slate-500'
                }`}>
                  {step.title}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg p-8">
          
          {/* Step 1: Welcome */}
          {currentStep === 1 && (
            <div className="text-center">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Welcome, {session.user.name || session.user.email}!
              </h2>
              <p className="text-slate-600 mb-8">
                You've successfully signed in with GitHub. Let's set up your documentation deployment in just a few steps.
              </p>
              <button
                onClick={handleNext}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-3 px-6 rounded-lg transition-all duration-200 flex items-center gap-2 mx-auto"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Step 2: Company Setup */}
          {currentStep === 2 && (
            <div>
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Building2 className="w-8 h-8 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Company Setup</h2>
                <p className="text-slate-600">Tell us about your organization</p>
              </div>

              <div className="max-w-md mx-auto space-y-6">
                <div>
                  <label htmlFor="company" className="block text-sm font-medium text-slate-700 mb-2">
                    Company Name
                  </label>
                  <input
                    id="company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Enter your company name"
                    className="w-full px-3 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <button
                  onClick={handleNext}
                  disabled={!companyName.trim()}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Repository Selection */}
          {currentStep === 3 && (
            <div>
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Github className="w-8 h-8 text-purple-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Connect Repository</h2>
                <p className="text-slate-600">Select a repository to deploy your documentation</p>
              </div>

              <div className="max-w-2xl mx-auto space-y-4">
                {mockRepos.map((repo) => (
                  <div
                    key={repo.name}
                    onClick={() => setSelectedRepo(repo.fullName)}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                      selectedRepo === repo.fullName
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <GitBranch className="w-5 h-5 text-slate-500" />
                      <div className="flex-1">
                        <h3 className="font-medium text-slate-900">{repo.fullName}</h3>
                        <p className="text-sm text-slate-600">{repo.description}</p>
                      </div>
                      {selectedRepo === repo.fullName && (
                        <CheckCircle2 className="w-5 h-5 text-blue-600" />
                      )}
                    </div>
                  </div>
                ))}

                <button
                  onClick={handleNext}
                  disabled={!selectedRepo}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 mt-6"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Ready to Deploy */}
          {currentStep === 4 && (
            <div className="text-center">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Rocket className="w-10 h-10 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">You're all set!</h2>
              <div className="bg-slate-50 rounded-lg p-6 mb-8 max-w-md mx-auto">
                <div className="space-y-3 text-left">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span className="text-slate-700">Company: {companyName}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span className="text-slate-700">Repository: {selectedRepo}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span className="text-slate-700">Auto-deployments enabled</span>
                  </div>
                </div>
              </div>
              <p className="text-slate-600 mb-8">
                Your documentation site is ready to deploy! Go to your dashboard to manage deployments and monitor your site.
              </p>
              <button
                onClick={handleFinish}
                className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-medium py-3 px-6 rounded-lg transition-all duration-200 flex items-center gap-2 mx-auto"
              >
                <Rocket className="w-5 h-5" />
                Go to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}