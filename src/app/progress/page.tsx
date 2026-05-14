"use client";

import { useMemo, useEffect, useState } from "react";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/nav/app-sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  TrendingDown, 
  TrendingUp, 
  Camera, 
  Dumbbell, 
  History as HistoryIcon,
  Loader2
} from "lucide-react";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useUser, useCollection, useFirebase, useDoc } from "@/firebase";
import { collection, query, orderBy, limit, doc } from "firebase/firestore";
import { format } from "date-fns";

const GUEST_UID = "guest-user-session";

export default function ProgressPage() {
  const { user } = useUser();
  const { db } = useFirebase();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const effectiveUid = user?.uid || GUEST_UID;
  const userDocRef = useMemo(() => db ? doc(db, 'users', effectiveUid) : null, [effectiveUid, db]);
  const { data: profile } = useDoc(userDocRef);

  const mealsQuery = useMemo(() => db ? query(
    collection(db, 'users', effectiveUid, 'meals'), 
    orderBy('timestamp', 'desc'), 
    limit(20)
  ) : null, [effectiveUid, db]);
  const { data: meals, loading: mealsLoading } = useCollection(mealsQuery);

  const workoutsQuery = useMemo(() => db ? query(
    collection(db, 'users', effectiveUid, 'workouts'), 
    orderBy('timestamp', 'desc'), 
    limit(20)
  ) : null, [effectiveUid, db]);
  const { data: workouts, loading: workoutsLoading } = useCollection(workoutsQuery);

  const timeline = useMemo(() => {
    const combined = [
      ...(meals || []).map(m => ({
        id: m.id,
        type: 'food',
        title: `Nutri-Scan: ${m.foodName}`,
        detail: `${m.calories} kcal • ${m.protein}g Protein`,
        timestamp: m.timestamp?.toDate ? m.timestamp.toDate() : new Date(m.timestamp),
        icon: Camera,
        color: 'text-accent'
      })),
      ...(workouts || []).map(w => ({
        id: w.id,
        type: 'workout',
        title: `${w.exerciseType?.charAt(0).toUpperCase() + w.exerciseType?.slice(1)} Session`,
        detail: `${w.repCount} reps completed`,
        timestamp: w.timestamp?.toDate ? w.timestamp.toDate() : new Date(w.timestamp),
        icon: Dumbbell,
        color: 'text-primary'
      }))
    ];

    return combined.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [meals, workouts]);

  const stats = useMemo(() => {
    return {
      totalSessions: workouts?.length || 0,
      currentWeight: profile?.weight || "--",
      goal: profile?.goal || "fitness"
    };
  }, [workouts, profile]);

  if (!mounted || mealsLoading || workoutsLoading) {
    return (
      <div className="min-h-svh flex items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  const mealImage = PlaceHolderImages.find(img => img.id === "healthy-meal");
  const workoutImage = PlaceHolderImages.find(img => img.id === "gym-equipment");

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center justify-between px-6 border-b border-sidebar-border sticky top-0 z-10 bg-background/80 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-xl font-headline font-bold">Chronicle Progress</h1>
          </div>
        </header>

        <main className="p-6 max-w-7xl mx-auto w-full space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-sidebar-border bg-card/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Current Weight</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="text-4xl font-headline font-black">{stats.currentWeight}<span className="text-xl font-medium ml-1">kg</span></div>
                  <Badge variant="outline" className="border-sidebar-border font-mono uppercase tracking-widest">Active</Badge>
                </div>
              </CardContent>
            </Card>
            <Card className="border-sidebar-border bg-card/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Strategic Goal</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="text-2xl font-headline font-black uppercase tracking-tight text-primary">{stats.goal}</div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-sidebar-border bg-card/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Total Sessions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="text-4xl font-headline font-black">{stats.totalSessions}</div>
                  <Badge variant="outline" className="border-sidebar-border font-mono uppercase tracking-widest">Level {Math.floor(stats.totalSessions / 5) + 1}</Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="history" className="space-y-6">
            <TabsList className="bg-secondary/30 p-1 border border-sidebar-border">
              <TabsTrigger value="history" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Activity Timeline</TabsTrigger>
              <TabsTrigger value="photos" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Progress Context</TabsTrigger>
            </TabsList>

            <TabsContent value="history" className="space-y-4">
              {timeline.length > 0 ? timeline.map((item) => (
                <div key={`${item.type}-${item.id}`} className="flex gap-4 p-4 rounded-2xl bg-card/30 border border-sidebar-border items-start hover:bg-secondary/20 transition-colors cursor-pointer group">
                  <div className={`p-3 rounded-xl bg-secondary/50 ${item.color} group-hover:scale-110 transition-transform`}>
                    <item.icon className="size-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                      <div>
                        <h4 className="font-bold text-lg leading-none mb-1">{item.title}</h4>
                        <p className="text-sm text-muted-foreground">{item.detail}</p>
                      </div>
                      <span className="text-xs font-mono text-muted-foreground uppercase mt-2 md:mt-0">
                        {format(item.timestamp, 'MMM d, h:mm a')}
                      </span>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="text-center py-20 border-2 border-dashed border-sidebar-border rounded-3xl text-muted-foreground">
                  <HistoryIcon className="size-12 mx-auto mb-4 opacity-20" />
                  <p className="font-medium">No activity logged yet. Start scanning meals or tracking workouts!</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="photos" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { date: 'Recent', img: mealImage?.imageUrl, label: 'Latest Meal Insight' },
                { date: 'Live', img: workoutImage?.imageUrl, label: 'Form Recognition Frame' },
                { date: 'System', img: PlaceHolderImages.find(i => i.id === 'running-outdoor')?.imageUrl, label: 'Training Context' },
              ].map((photo, i) => (
                <Card key={i} className="border-sidebar-border bg-card overflow-hidden group">
                  <div className="aspect-square relative overflow-hidden">
                    <Image 
                      src={photo.img || ""} 
                      alt={photo.label} 
                      fill 
                      className="object-cover group-hover:scale-105 transition-transform duration-500" 
                      data-ai-hint="fitness photography"
                    />
                  </div>
                  <CardHeader className="p-4">
                    <CardTitle className="text-sm font-headline">{photo.label}</CardTitle>
                    <CardDescription className="text-xs font-mono">{photo.date}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
