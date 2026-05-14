
"use client";

import { useEffect, useMemo, useState } from "react";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/nav/app-sidebar";
import { StatCard } from "@/components/dashboard/stat-card";
import {
  Flame,
  Heart,
  Footprints,
  Zap,
  Apple,
  Calendar,
  Bot,
  Loader2,
  Settings as SettingsIcon,
  Globe,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useUser, useDoc, useCollection, useFirebase } from "@/firebase";
import { collection, query, orderBy, limit, doc } from "firebase/firestore";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const GUEST_UID = "guest-user-session";

export default function DashboardPage() {
  const { user } = useUser();
  const { db } = useFirebase();
  const [mounted, setMounted] = useState(false);
  
  const heroImage = useMemo(() => PlaceHolderImages.find(img => img.id === "hero-fitness"), []);

  useEffect(() => {
    setMounted(true);
  }, []);

  const effectiveUid = user?.uid || GUEST_UID;

  const userDocRef = useMemo(() => (db) ? doc(db, 'users', effectiveUid) : null, [effectiveUid, db]);
  const { data: profile } = useDoc(userDocRef);

  const mealsQuery = useMemo(() => (db) ? query(collection(db, 'users', effectiveUid, 'meals'), orderBy('timestamp', 'desc'), limit(50)) : null, [effectiveUid, db]);
  const { data: meals } = useCollection(mealsQuery);

  const workoutsQuery = useMemo(() => (db) ? query(collection(db, 'users', effectiveUid, 'workouts'), orderBy('timestamp', 'desc'), limit(20)) : null, [effectiveUid, db]);
  const { data: workouts } = useCollection(workoutsQuery);

  const dailyTotals = useMemo(() => {
    if (!mounted || !meals) return { calories: 0, protein: 0, carbs: 0, fat: 0 };
    const today = new Date().toDateString();
    
    return meals.reduce((acc, meal: any) => {
      let date;
      if (meal.timestamp?.toDate) {
        date = meal.timestamp.toDate();
      } else if (meal.timestamp?.seconds) {
        date = new Date(meal.timestamp.seconds * 1000);
      } else {
        date = new Date(meal.timestamp);
      }

      if (date.toDateString() === today) {
        return {
          calories: acc.calories + (meal.calories || 0),
          protein: acc.protein + (meal.protein || 0),
          carbs: acc.carbs + (meal.carbs || 0),
          fat: acc.fat + (meal.fat || 0),
        };
      }
      return acc;
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  }, [meals, mounted]);

  if (!mounted) {
    return (
      <div className="min-h-svh flex items-center justify-center bg-[#050505]">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  const caloricQuota = profile?.targetCalories || 2500;
  const displayName = user?.displayName || "Guest Agent";

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="bg-[#050505]">
        <header className="flex h-20 shrink-0 items-center justify-between gap-2 px-8 border-b border-sidebar-border sticky top-0 z-10 bg-background/80 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <SidebarTrigger className="h-10 w-10" />
            <div>
              <h1 className="text-2xl font-headline font-bold uppercase tracking-tight logo-gradient">Nutri AI</h1>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-accent">SCAN • ANALYZE • TRAIN • TRANSFORM</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button asChild variant="outline" size="icon" className="h-10 w-10 border-primary/30 bg-primary/5 hover:bg-primary/10 shadow-lg shadow-primary/10 rounded-xl">
              <Link href="/settings">
                <SettingsIcon className="size-5 text-primary" />
              </Link>
            </Button>
            <Badge variant="outline" className="font-mono bg-primary/5 border-primary/20 text-primary px-3 py-1 uppercase text-[9px] tracking-widest hidden md:flex">
              GUEST_MODE: ACTIVE
            </Badge>
            <div className="size-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center font-black text-sm text-white shadow-lg shadow-primary/20 uppercase">
              {displayName.substring(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 p-8 space-y-10 max-w-7xl mx-auto w-full">
          <div className="relative h-80 rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl group">
            <Image
              src={heroImage?.imageUrl || ""}
              alt="Performance hero"
              fill
              className="object-cover grayscale-[0.2] group-hover:scale-105 transition-transform duration-1000"
              priority
              data-ai-hint="fitness tech"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/20 to-transparent p-12 flex flex-col justify-center">
              <Badge className="w-fit mb-6 bg-accent text-accent-foreground shadow-lg font-black tracking-widest text-[10px] px-3 py-1 uppercase">Bio-Sync Active</Badge>
              <h2 className="text-6xl font-headline font-black mb-3 tracking-tighter uppercase leading-none">
                {profile?.weight ? `Status: ${profile.weight}KG` : 'Guest Protocol'}
              </h2>
              <p className="text-muted-foreground max-w-md font-medium text-lg italic">
                Optimization targeted at <span className="text-primary font-bold uppercase">{profile?.goal || 'General Health'}</span>. Analyzing real-time metabolic telemetry.
              </p>
              <div className="mt-8 flex gap-4">
                <Link href="/settings">
                  <Button className="bg-primary hover:bg-primary/90 font-black uppercase tracking-widest text-[10px] h-12 rounded-2xl">
                    <Globe className="size-4 mr-2" /> Launch Free Website
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Caloric Load"
              value={dailyTotals.calories}
              unit="kcal"
              icon={Flame}
              trend="Target Synchronized"
              className="neon-glow-blue border-primary/20"
            />
            <StatCard
              title="Heart Delta"
              value={72}
              unit="bpm"
              icon={Heart}
              trend="Device Linked"
              className="animate-breathing border-accent/20 neon-glow-green"
            />
            <StatCard
              title="Kinetic Units"
              value={workouts?.length || 0}
              unit="sessions"
              icon={Footprints}
              trend="History Analyzed"
              className="border-sidebar-border"
            />
            <StatCard
              title="Amino Factor"
              value={dailyTotals.protein}
              unit="g"
              icon={Apple}
              trend={`${dailyTotals.protein > 0 ? Math.round((dailyTotals.protein/150)*100) : 0}% Daily`}
              className="border-sidebar-border"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10">
            <Card className="lg:col-span-2 border-sidebar-border bg-card/40 backdrop-blur-md shadow-2xl rounded-3xl overflow-hidden">
              <CardHeader className="bg-white/5 border-b border-white/5 p-8">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <CardTitle className="font-headline text-2xl tracking-tight uppercase">Metabolic Efficiency</CardTitle>
                    <CardDescription className="text-xs font-black uppercase tracking-widest text-muted-foreground">Intake vs. Performance Analysis</CardDescription>
                  </div>
                  <Badge variant="secondary" className="bg-primary/20 text-primary font-black px-4 py-1 uppercase text-[10px] tracking-widest">
                    {dailyTotals.calories > caloricQuota ? 'LOAD SURPLUS' : 'OPTIMAL PATH'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-8 space-y-8">
                <div className="space-y-4">
                  <div className="flex justify-between text-xs font-black uppercase tracking-widest">
                    <span className="text-muted-foreground">Daily Caloric Quota ({caloricQuota} kcal)</span>
                    <span className="text-primary">{dailyTotals.calories} / {caloricQuota} kcal</span>
                  </div>
                  <Progress value={Math.min((dailyTotals.calories / caloricQuota) * 100, 100)} className="h-3 bg-secondary rounded-full" />
                </div>
                
                <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/5">
                  {[
                    { label: 'Protein', value: dailyTotals.protein, unit: 'g', color: 'text-primary' },
                    { label: 'Carbs', value: dailyTotals.carbs, unit: 'g', color: 'text-accent' },
                    { label: 'Fats', value: dailyTotals.fat, unit: 'g', color: 'text-amber-500' }
                  ].map((macro) => (
                    <div key={macro.label} className="text-center p-6 rounded-2xl bg-secondary/30 border border-white/5 hover:bg-secondary/50 transition-colors">
                      <div className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em] mb-2">{macro.label}</div>
                      <div className={`text-2xl font-headline font-black ${macro.color}`}>{macro.value}{macro.unit}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-primary/20 bg-primary/5 backdrop-blur-md shadow-2xl rounded-3xl overflow-hidden">
              <CardHeader className="p-8">
                <CardTitle className="font-headline flex items-center gap-3 text-primary uppercase tracking-tighter text-2xl">
                  <Bot className="size-8" />
                  Nutri Insight
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 pt-0 space-y-8">
                <div className="p-6 rounded-2xl bg-background/50 border border-primary/20 space-y-4 relative">
                  <div className="absolute top-0 right-6 transform -translate-y-1/2 bg-primary text-white text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg shadow-primary/20">Live AI</div>
                  <p className="text-base font-medium italic leading-relaxed text-foreground/90 leading-tight">
                    {dailyTotals.protein < 100 ? "“Strategy Alert: Your current Amino Factor is low. Prioritize protein synthesis in your next scan to support fiber repair.”" : "“Metabolic peak achieved. Your current nutrient distribution is within the optimal coaching window. Maintain current velocity.”"}
                  </p>
                </div>
                
                <div className="space-y-4">
                  {[
                    { label: 'Nutri-Scan', sub: 'Vision Analysis', icon: Calendar, color: 'text-accent', bg: 'bg-accent/10', url: '/scanner' },
                    { label: 'Kinetic Capture', sub: 'Body Form Sync', icon: Zap, color: 'text-primary', bg: 'bg-primary/10', url: '/workouts' }
                  ].map((tool) => (
                    <Link key={tool.label} href={tool.url}>
                      <div className="flex items-center gap-4 p-5 rounded-2xl hover:bg-white/5 cursor-pointer transition-all border border-transparent hover:border-white/10 group mb-4">
                        <div className={`${tool.bg} p-3 rounded-xl shadow-inner group-hover:scale-110 transition-transform`}>
                          <tool.icon className={`size-5 ${tool.color}`} />
                        </div>
                        <div>
                          <div className="text-sm font-black uppercase tracking-tight">{tool.label}</div>
                          <div className="text-[9px] text-muted-foreground font-black uppercase tracking-widest">{tool.sub}</div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
