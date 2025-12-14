import { useState } from 'react';
import { useSignUp, useSignIn } from '@clerk/clerk-react';
import { Code2, Palette, Database, BookOpen, Eye, EyeOff } from 'lucide-react';
import { VerifyEmail } from './VerifyEmail';

export function SignUpPage() {
  const { isLoaded, signUp, setActive } = useSignUp();
  const { signIn } = useSignIn();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showVerification, setShowVerification] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) {
      console.log('Clerk not loaded yet');
      return;
    }
    
    if (!signUp) {
      console.log('SignUp object not available');
      setError('Authentication service not ready. Please try again.');
      return;
    }

    // Basic validation
    if (!email.trim() || !password.trim() || !firstName.trim() || !lastName.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    if (password.trim().length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const signupData = {
        emailAddress: email.trim(),
        password: password.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      };
      
      console.log('Attempting signup with data:', signupData);
      
      const result = await signUp.create(signupData);

      console.log('Signup result:', result);

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        window.location.href = '/';
      } else if (result.status === 'missing_requirements') {
        // Handle email verification or other requirements
        console.log('Missing requirements:', result.missingFields);
        console.log('Required fields:', result.requiredFields);
        
        // Check if email verification is required
        if (result.requiredFields && result.requiredFields.includes('email_address')) {
          try {
            // Prepare email verification
            await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
            setShowVerification(true);
          } catch (verifyErr: any) {
            console.error('Email verification preparation failed:', verifyErr);
            setError('Failed to send verification email. Please try again.');
          }
        } else {
          // For other missing requirements, show verification screen
          setShowVerification(true);
        }
      } else {
        console.log('Signup status:', result.status);
        // For any other status that's not complete, try to prepare email verification
        try {
          await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
          setShowVerification(true);
        } catch (verifyErr: any) {
          console.error('Email verification preparation failed:', verifyErr);
          setError('Account created but verification failed. Please try signing in.');
        }
      }
    } catch (err: any) {
      console.error('Signup error:', err);
      console.error('Full error object:', JSON.stringify(err, null, 2));
      
      let errorMessage = 'An error occurred during sign up';
      
      if (err.errors && err.errors.length > 0) {
        errorMessage = err.errors[0].message;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialSignUp = async (strategy: 'oauth_google') => {
    if (!isLoaded || !signIn) return;
    
    setSocialLoading(strategy);
    
    try {
      // Use signIn for OAuth even on signup page - OAuth providers handle new vs existing users
      await signIn.authenticateWithRedirect({
        strategy,
        redirectUrl: window.location.origin,
        redirectUrlComplete: window.location.origin,
      });
    } catch (err: any) {
      console.error('Social sign up error:', err);
      setError(err.errors?.[0]?.message || 'An error occurred during social sign up');
      setSocialLoading(null);
    }
  };

  // Show verification screen if needed
  if (showVerification) {
    return <VerifyEmail onBack={() => setShowVerification(false)} />;
  }

  return (
    <div className="min-h-screen bg-black text-white flex max-h-screen">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-black flex-col justify-between p-12">
        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-16">
            <div className="p-2 bg-teal-500 rounded-lg">
              <Code2 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold">
              SQL<span className="text-teal-400">Playground</span>
            </h1>
          </div>

          <h2 className="text-4xl font-bold mb-6 text-gray-300">
            Master SQL through <span className="text-teal-400">interactive</span> practice
          </h2>

          {/* Features */}
          <div className="space-y-6 mt-12">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-blue-600 rounded-lg mt-1">
                <Palette className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">4 Editor Themes</h3>
                <p className="text-gray-400 text-sm">VS Dark, GitHub Light, Dracula, and Monokai with syntax highlighting</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="p-2 bg-purple-600 rounded-lg mt-1">
                <Database className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">Custom Schema Support</h3>
                <p className="text-gray-400 text-sm">Import/export SQLite databases and create views in browser</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="p-2 bg-yellow-600 rounded-lg mt-1">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">Smart Query Execution</h3>
                <p className="text-gray-400 text-sm">Run entire scripts or selected portions with instant results</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-8">
          <div className="text-center">
            <div className="text-3xl font-bold text-teal-400">4</div>
            <div className="text-xs text-gray-400 uppercase tracking-wider">Editor Themes</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-teal-400">32</div>
            <div className="text-xs text-gray-400 uppercase tracking-wider">Practice Questions</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-teal-400">∞</div>
            <div className="text-xs text-gray-400 uppercase tracking-wider">Custom Schemas</div>
          </div>
        </div>
      </div>

      {/* Right Side - Sign Up Form */}
      <div className="w-full lg:w-1/2 flex flex-col items-center bg-gray-900 overflow-y-auto">
        <div className="w-full max-w-sm py-8 px-6 sm:px-12 min-h-full flex flex-col justify-center">
          {/* Mobile Header */}
          <div className="lg:hidden mb-6 flex items-center justify-center gap-2">
            <div className="p-2 bg-teal-500 rounded-lg">
              <Code2 className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold">
              SQL<span className="text-teal-400">Playground</span>
            </h1>
          </div>

          {/* Form Header */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold mb-2">Create your account</h2>
            <p className="text-gray-400 text-sm">Start learning SQL today and level up your skills</p>
          </div>

          {/* Social Login Buttons */}
          <div className="mb-4">
            <button 
              onClick={() => handleSocialSignUp('oauth_google')}
              disabled={socialLoading === 'oauth_google'}
              className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-white hover:bg-gray-100 disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900 rounded-lg transition-colors font-medium text-sm"
            >
              {socialLoading === 'oauth_google' ? (
                <>
                  <div className="w-5 h-5 border-2 border-gray-300 border-t-gray-900 rounded-full animate-spin"></div>
                  Connecting...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Google
                </>
              )}
            </button>
          </div>

          {/* Divider */}
          <div className="relative mb-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gray-900 text-gray-400">or</span>
            </div>
          </div>



          {/* Email/Password Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  First name
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                  placeholder="John"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Last name
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                  placeholder="Doe"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                placeholder="john@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Password
                <span className="text-xs text-gray-400 ml-2">(min. 8 characters)</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent pr-10 text-sm"
                  placeholder="••••••••••"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-teal-500 hover:bg-teal-600 disabled:bg-teal-700 disabled:cursor-not-allowed text-white font-semibold py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
              <span className="text-lg">→</span>
            </button>


          </form>

          {/* Footer */}
          <div className="text-center mt-6">
            <p className="text-gray-400 text-sm">
              Already have an account?{' '}
              <a href="/sign-in" className="text-teal-400 hover:text-teal-300 font-medium">
                Sign in
              </a>
            </p>
          </div>

          {/* Clerk Badge */}
          <div className="flex items-center justify-center mt-6 gap-2 text-xs text-gray-500">
            <span>Secured by</span>
            <div className="flex items-center gap-1">
              <div className="w-4 h-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded"></div>
              <span className="font-medium">clerk</span>
            </div>
          </div>
          

        </div>
      </div>

      {/* Error Popup */}
      {error && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 border border-red-500 rounded-lg p-6 max-w-sm w-full mx-4 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-sm">!</span>
              </div>
              <h3 className="text-white font-semibold">Error</h3>
            </div>
            <p className="text-gray-300 text-sm mb-4">{error}</p>
            <button
              onClick={() => setError('')}
              className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
