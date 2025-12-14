import { useState } from 'react';
import { useSignUp } from '@clerk/clerk-react';
import { Code2, Mail, ArrowLeft } from 'lucide-react';

interface VerifyEmailProps {
  onBack: () => void;
}

export function VerifyEmail({ onBack }: VerifyEmailProps) {
  const { isLoaded, signUp, setActive } = useSignUp();
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;

    setIsLoading(true);
    setError('');

    try {
      const result = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        window.location.href = '/';
      } else {
        console.log('Verification result:', result);
        setError('Verification incomplete. Please try again.');
      }
    } catch (err: any) {
      console.error('Verification error:', err);
      setError(err.errors?.[0]?.message || 'Invalid verification code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!isLoaded) return;

    try {
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setError('');
      // Show success message
    } catch (err: any) {
      setError(err.errors?.[0]?.message || 'Failed to resend code');
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex max-h-screen">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-black flex-col justify-center items-center p-12">
        <div className="text-center">
          <div className="p-4 bg-teal-500/20 rounded-full mb-6 inline-block">
            <Mail className="w-12 h-12 text-teal-400" />
          </div>
          <h2 className="text-3xl font-bold mb-4 text-gray-300">
            Check your email
          </h2>
          <p className="text-gray-400 text-lg">
            We've sent a verification code to your email address. Enter it below to complete your account setup.
          </p>
        </div>
      </div>

      {/* Right Side - Verification Form */}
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
            <h2 className="text-2xl font-bold mb-2">Verify your email</h2>
            <p className="text-gray-400 text-sm">Enter the verification code sent to your email</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-900/50 border border-red-700 rounded-lg text-red-200 text-sm">
              {error}
            </div>
          )}

          {/* Verification Form */}
          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Verification Code
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm text-center tracking-widest"
                placeholder="000000"
                required
                maxLength={6}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-teal-500 hover:bg-teal-600 disabled:bg-teal-700 disabled:cursor-not-allowed text-white font-semibold py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
            >
              {isLoading ? 'Verifying...' : 'Verify Email'}
            </button>
          </form>

          {/* Resend Code */}
          <div className="text-center mt-4">
            <button
              onClick={handleResend}
              className="text-teal-400 hover:text-teal-300 text-sm font-medium"
            >
              Didn't receive the code? Resend
            </button>
          </div>

          {/* Back Button */}
          <div className="text-center mt-6">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-400 hover:text-gray-300 text-sm mx-auto"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to sign up
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}