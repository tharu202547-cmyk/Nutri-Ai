'use client';

import { useState, useEffect } from 'react';
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/nav/app-sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFirebase, useUser, useDoc } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { User, Weight, Ruler, Target, Save, Loader2 } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

const GUEST_UID = "guest-user-session";

export default function ProfilePage() {
  const { user } = useUser();
  const { db } = useFirebase();
  const { toast } = useToast();
  
  const effectiveUid = user?.uid || GUEST_UID;
  const userDocRef = db ? doc(db, 'users', effectiveUid) : null;
  const { data: profile, loading: profileLoading } = useDoc(userDocRef);

  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [goal, setGoal] = useState('fitness');
  const [saving, setSaving] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (profile) {
      setWeight(profile.weight?.toString() || '');
      setHeight(profile.height?.toString() || '');
      setGoal(profile.goal || 'fitness');
    }
  }, [profile]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    
    const data = {
      uid: effectiveUid,
      displayName: user?.displayName || 'Guest User',
      weight: parseFloat(weight) || 0,
      height: parseFloat(height) || 0,
      goal: goal,
      updatedAt: serverTimestamp(),
    };

    const docRef = doc(db, 'users', effectiveUid);
    setDoc(docRef, data, { merge: true })
      .then(() => {
        toast({
          title: "Profile Updated",
          description: "Your physical metrics have been synchronized with Nutri AI.",
        });
      })
      .catch(async (error: any) => {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data,
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setSaving(false);
      });
  };

  if (!mounted || profileLoading) {
    return (
      <div className="min-h-svh flex items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center justify-between px-6 border-b border-sidebar-border sticky top-0 z-10 bg-background/80 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-xl font-headline font-bold">Nutri AI Profile</h1>
          </div>
        </header>

        <main className="p-6 max-w-2xl mx-auto w-full space-y-6">
          <Card className="border-sidebar-border bg-card/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <User className="size-5 text-primary" />
                Bio-Metric Configuration
              </CardTitle>
              <CardDescription>Update your status for precision-grade AI coaching. Currently in Guest Session.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Weight className="size-4" /> Weight (kg)
                    </Label>
                    <Input 
                      type="number" 
                      step="0.1" 
                      value={weight} 
                      onChange={(e) => setWeight(e.target.value)} 
                      placeholder="e.g. 75.5"
                      className="bg-background/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Ruler className="size-4" /> Height (cm)
                    </Label>
                    <Input 
                      type="number" 
                      value={height} 
                      onChange={(e) => setHeight(e.target.value)} 
                      placeholder="e.g. 180"
                      className="bg-background/50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Target className="size-4" /> Strategic Goal
                  </Label>
                  <Select value={goal} onValueChange={setGoal}>
                    <SelectTrigger className="bg-background/50">
                      <SelectValue placeholder="Select a goal" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fat loss">Fat Loss</SelectItem>
                      <SelectItem value="muscle gain">Muscle Gain</SelectItem>
                      <SelectItem value="fitness">General Fitness</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button type="submit" className="w-full h-12 font-bold" disabled={saving}>
                  {saving ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Save className="mr-2 size-4" />}
                  Synchronize Data
                </Button>
              </form>
            </CardContent>
          </Card>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
