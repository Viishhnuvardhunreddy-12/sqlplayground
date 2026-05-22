import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
  useUser,
} from '@clerk/clerk-react';
import { LogIn, UserPlus } from 'lucide-react';

export function Login() {
  const { user } = useUser();

  return (
    <div className="flex items-center gap-3">
      <SignedOut>
        <div className="flex items-center gap-2">
          <SignInButton mode="redirect" signUpFallbackRedirectUrl="/sign-up">
            <button type="button" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors font-medium text-sm">
              <LogIn className="w-4 h-4" />
              Sign In
            </button>
          </SignInButton>
          <SignUpButton mode="redirect" signInFallbackRedirectUrl="/sign-in">
            <button type="button" className="flex items-center gap-2 px-4 py-2 rounded-lg border border-brand-600 text-brand-600 dark:text-brand-400 dark:border-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950 transition-colors font-medium text-sm">
              <UserPlus className="w-4 h-4" />
              Sign Up
            </button>
          </SignUpButton>
        </div>
      </SignedOut>
      <SignedIn>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
            {user?.firstName || user?.emailAddresses[0]?.emailAddress}
          </span>
          <UserButton afterSignOutUrl="/" />
        </div>
      </SignedIn>
    </div>
  );
}

