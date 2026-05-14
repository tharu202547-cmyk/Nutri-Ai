"use client";

import { useState, useMemo, useEffect } from "react";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/nav/app-sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot, Loader2, Sparkles, BrainCircuit, Target, Lightbulb, ClipboardList } from "lucide-react";
import { getCoachingRecommendation, type CoachingRecommendationOutput } from "@/ai/flows/coaching-recommendation-flow";
import { useUser, useDoc, useCollection, useFirebase } from "@/firebase";
import { collection, query, orderBy, limit, doc } from "firebase/firestore";

const GUEST_UID = "guest-user-session";

export default function CoachPage() {
  const { user } = useUser();
  const { db } = useFirebase();
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<CoachingRecommendationOutput | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const effectiveUid = user?.uid || GUEST_UID;

  const userDocRef = useMemo(() => (db) ? doc(db, 'users', effectiveUid) : null, [effectiveUid, db]);
  const { data: profile } = useDoc(userDocRef);

  const mealsQuery = useMemo(() => (db) ? query(collection(db, 'users', effectiveUid, 'meals'), orderBy('timestamp', 'desc'), limit(10)) : null, [effectiveUid, db]);
  const { data: meals } = useCollection(mealsQuery);

  const workoutsQuery = useMemo(() => (db) ? query(collection(db, 'users', effectiveUid, 'workouts'), orderBy('timestamp', 'desc'), limit(10)) : null, [effectiveUid, db]);
  const { data: workouts } = useCollection(workoutsQuery);

  const summaries = useMemo(() => {
    const foodSum = meals?.map(m => `${m.foodName} (${m.calories}kcal, ${m.protein}g protein)`).join(", ") || "No recent food data.";
    const workoutSum = workouts?.map(w => `${w.exerciseType}: ${w.repCount} reps`).join(", ") || "No recent workout data.";
    return { food: foodSum, workouts: workoutSum };
  }, [meals, workouts]);

  const fetchRecommendation = async () => {
    setLoading(true);
    try {
      const res = await getCoachingRecommendation({
        userGoal: (profile?.goal as 'fat loss' | 'muscle gain' | 'fitness') || "fitness",
        loggedFoodSummary: summaries.food,
        workoutSummary: summaries.workouts,
        sleepSummary: "Averaging 7 hours of sleep. User reports feeling generally okay but looking for optimization.",
        progressSummary: profile?.weight ? `Current weight is ${profile.weight}kg. Target goal is ${profile.goal}.` : "Starting journey, no progress data yet.",
      });
      setRecommendation(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center justify-between px-6 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-xl font-headline font-bold">Nutri AI Coach</h1>
          </div>
        </header>

        <main className="p-6 max-w-5xl mx-auto w-full space-y-6">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="flex-1 space-y-6">
              <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="bg-primary text-primary-foreground p-3 rounded-2xl shadow-lg shadow-primary/20">
                      <Bot className="size-8" />
                    </div>
                    <div>
                      <CardTitle className="font-headline text-2xl tracking-tight">Meet Nutri AI Coach</CardTitle>
                      <CardDescription>Synchronizing your performance history for analysis.</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <DataTag icon={Target} label="Goal" value={profile?.goal || "Select Goal"} />
                    <DataTag icon={ClipboardList} label="Status" value={profile?.weight ? `${profile.weight}kg` : "Incomplete Profile"} />
                  </div>
                  <Button 
                    onClick={fetchRecommendation} 
                    disabled={loading} 
                    className="w-full bg-primary hover:bg-primary/90 h-12 font-bold text-lg"
                  >
                    {loading ? <Loader2 className="size-5 mr-2 animate-spin" /> : <Sparkles className="size-5 mr-2" />}
                    Analyze Performance Data
                  </Button>
                </CardContent>
              </Card>

              {recommendation && (
                <Card className="border-sidebar-border bg-card/50 overflow-hidden animate-in fade-in slide-in-from-right-4">
                  <CardHeader className="bg-secondary/20 border-b border-sidebar-border">
                    <div className="flex items-center gap-2">
                      <BrainCircuit className="size-5 text-primary" />
                      <CardTitle className="font-headline">Strategic Analysis</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-6">
                    <div className="prose prose-invert max-w-none">
                      <p className="text-lg leading-relaxed">{recommendation.recommendation}</p>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-headline text-lg flex items-center gap-2 text-accent">
                        <Lightbulb className="size-5" />
                        Actionable Protocol
                      </h3>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {recommendation.actionableTips.map((tip, i) => (
                          <li key={i} className="bg-secondary/50 p-4 rounded-xl border border-sidebar-border flex items-start gap-3">
                            <span className="bg-primary/20 text-primary size-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{i+1}</span>
                            <span className="text-sm font-medium leading-snug">{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 rounded-xl bg-muted/30 border border-sidebar-border space-y-2">
                      <h4 className="text-xs font-black uppercase text-muted-foreground tracking-widest">Scientific Reasoning</h4>
                      <p className="text-sm text-muted-foreground italic">{recommendation.reasoning}</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="w-full md:w-80 space-y-4">
              <Card className="border-sidebar-border bg-card/30">
                <CardHeader>
                  <CardTitle className="text-sm font-headline uppercase tracking-widest text-primary">Live Context</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-black text-muted-foreground">Recent Food</p>
                    <p className="text-xs line-clamp-2 italic text-muted-foreground">"{summaries.food}"</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-black text-muted-foreground">Recent Workouts</p>
                    <p className="text-xs line-clamp-2 italic text-muted-foreground">"{summaries.workouts}"</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

function DataTag({ icon: Icon, label, value }: { icon: any, label: string, value: string }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-background/50 border border-sidebar-border">
      <Icon className="size-4 text-muted-foreground" />
      <div>
        <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">{label}</div>
        <div className="text-sm font-bold truncate">{value}</div>
      </div>
    </div>
  );
}
