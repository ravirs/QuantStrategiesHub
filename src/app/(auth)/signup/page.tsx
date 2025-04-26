'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { auth } from '@/config/firebase';
import { createUserWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { Loader2 } from 'lucide-react';

// Inline SVG for Google icon (same as login)
const GoogleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    <path d="M1 1h22v22H1z" fill="none"/>
  </svg>
);

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

     if (password.length < 6) {
        toast({ title: "Password Too Short", description: "Password must be at least 6 characters.", variant: "destructive" });
        setIsLoading(false);
        return;
     }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      // Update display name if provided
       if (displayName && userCredential.user) {
         await updateProfile(userCredential.user, { displayName: displayName });
       }

      toast({ title: "Signup Successful", description: "Welcome to QuantStrategies Hub!" });
      router.push('/'); // Redirect to home page after signup
    } catch (error: any) {
       console.error("Signup error:", error);
        let description = "An unexpected error occurred.";
       if (error.code === 'auth/email-already-in-use') {
           description = "This email address is already registered. Please log in instead.";
       } else if (error.code === 'auth/invalid-email') {
            description = "Please enter a valid email address.";
       } else if (error.code === 'auth/weak-password') {
             description = "Password is too weak. Please choose a stronger password.";
       }
      toast({ title: "Signup Failed", description: description, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

   const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
       toast({ title: "Signup Successful", description: "Welcome!" });
      router.push('/'); // Redirect to home
    } catch (error: any) {
        console.error("Google Sign-in error:", error);
        let description = "Could not sign up with Google. Please try again.";
        if (error.code === 'auth/popup-closed-by-user') {
            description = "Google Sign-up cancelled.";
        } else if (error.code === 'auth/account-exists-with-different-credential') {
             description = "An account already exists with this email. Try logging in with your original method.";
        }
      toast({ title: "Google Sign-up Failed", description: description, variant: "destructive" });
    } finally {
      setIsGoogleLoading(false);
    }
  };


  return (
    <Card className="w-full max-w-sm mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl">Sign Up</CardTitle>
        <CardDescription>Create an account to explore strategies and contribute ideas.</CardDescription>
      </CardHeader>
       <form onSubmit={handleSignup}>
        <CardContent className="grid gap-4">
           {/* Google Sign-in Button */}
           <Button variant="outline" className="w-full" type="button" onClick={handleGoogleSignIn} disabled={isGoogleLoading || isLoading}>
              {isGoogleLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                 <GoogleIcon />
              )}
              <span className="ml-2">Sign up with Google</span>
            </Button>

             <div className="relative my-2">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                    Or continue with email
                    </span>
                </div>
             </div>

          {/* Email/Password Form */}
           <div className="grid gap-2">
            <Label htmlFor="displayName">Display Name (Optional)</Label>
            <Input
                id="displayName"
                placeholder="Your Name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                disabled={isLoading || isGoogleLoading}
            />
            </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="m@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading || isGoogleLoading}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
               placeholder="Must be at least 6 characters"
              disabled={isLoading || isGoogleLoading}
            />
          </div>
           <Button type="submit" className="w-full" disabled={isLoading || isGoogleLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create account
          </Button>
        </CardContent>
      </form>
      <CardFooter className="text-center text-sm">
        Already have an account?{' '}
        <Link href="/login" className="underline ml-1">
          Login
        </Link>
      </CardFooter>
    </Card>
  );
}
