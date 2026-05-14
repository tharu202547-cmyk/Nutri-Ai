"use client";

import { useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider
} from 'firebase/auth';
import { useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Lock, LogIn, UserPlus, Loader2, AlertCircle, Zap } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function LoginPage() {
  const { auth } = useFirebase();
  const router = useRouter();
  const { toast } = useToast();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [propagationError, setPropagationError] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
      toast({
        variant: "destructive",
        title: "Configuration Error",
        description: "Firebase Authentication is not initialized. Checking global protocol.",
      });
      return;
    }
    setLoading(true);
    setPropagationError(false);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      router.push('/');
    } catch (error: any) {
      const message = error.message || "";
      if (message.toLowerCase().includes("identitytoolkit") && message.toLowerCase().includes("blocked")) {
        setPropagationError(true);
      } else {
        toast({
          variant: "destructive",
          title: "Authentication Error",
          description: error.code === 'auth/invalid-credential' 
            ? "Invalid credentials. Verify your access protocol." 
            : message,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!auth) return;
    setLoading(true);
    setPropagationError(false);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      router.push('/');
    } catch (error: any) {
      const message = error.message || "";
      if (message.toLowerCase().includes("identitytoolkit") && message.toLowerCase().includes("blocked")) {
        setPropagationError(true);
      } else {
        toast({
          variant: "destructive",
          title: "Engine Sync Error",
          description: message,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-svh flex items-center justify-center p-6 bg-[#050505] relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px]" />

      <Card className="w-full max-w-md border-sidebar-border bg-card/40 backdrop-blur-2xl shadow-2xl relative z-10 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent to-primary animate-pulse" />
        
        <CardHeader className="text-center pb-8 pt-10">
          <div className="mx-auto bg-gradient-to-br from-primary to-accent p-0.5 rounded-2xl w-fit mb-6 shadow-[0_0_30px_rgba(0,163,255,0.4)]">
            <div className="bg-background rounded-[14px] p-3">
              <Zap className="size-10 text-primary" />
            </div>
          </div>
          <CardTitle className="font-headline text-4xl tracking-tighter uppercase logo-gradient">
            Nutri AI
          </CardTitle>
          <CardDescription className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground mt-2">
            SCAN • ANALYZE • TRAIN • TRANSFORM
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {propagationError && (
            <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle className="font-bold text-xs uppercase tracking-widest">Protocol Activation Required</AlertTitle>
              <AlertDescription className="text-[11px] leading-relaxed">
                The Identity Toolkit is synchronizing with global servers. This security protocol takes 2-5 minutes. Please refresh this interface shortly.
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground ml-1">Identity Protocol (Email)</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="agent@nutri.ai" 
                  className="pl-10 h-12 bg-background/50 border-sidebar-border focus:border-primary/50 transition-all"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  required 
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground ml-1">Access Key (Password)</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••"
                  className="pl-10 h-12 bg-background/50 border-sidebar-border focus:border-primary/50 transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  required 
                />
              </div>
            </div>
            <Button type="submit" className="w-full h-12 font-black uppercase tracking-widest bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20" disabled={loading}>
              {loading ? (
                <Loader2 className="animate-spin size-5" />
              ) : isLogin ? (
                <><LogIn className="mr-2 size-4" /> Initialize Session</>
              ) : (
                <><UserPlus className="mr-2 size-4" /> Register Protocol</>
              )}
            </Button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-sidebar-border" />
            </div>
            <div className="relative flex justify-center text-[9px] uppercase tracking-[0.5em] font-black">
              <span className="bg-[#050505] px-4 text-muted-foreground">Or Sync Global Identity</span>
            </div>
          </div>

          <Button variant="outline" className="w-full h-12 font-bold border-sidebar-border bg-transparent hover:bg-secondary/50" onClick={handleGoogleSignIn} disabled={loading}>
            {loading ? <Loader2 className="animate-spin size-4" /> : "Sync via Google Engine"}
          </Button>
        </CardContent>

        <CardFooter className="bg-secondary/20 py-4 flex justify-center">
          <Button variant="link" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors" onClick={() => setIsLogin(!isLogin)} disabled={loading}>
            {isLogin ? "Create New Agent ID" : "Return to Access Portal"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}