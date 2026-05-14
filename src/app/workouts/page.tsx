
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/nav/app-sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, Camera, Loader2, AlertTriangle, CheckCircle2, RotateCcw, Save } from "lucide-react";
import { trackRepAndForm, type RepAndFormTrackingOutput } from "@/ai/flows/rep-and-form-tracking-flow";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFirebase, useUser } from "@/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

type ExerciseType = 'push-ups' | 'squats' | 'plank' | 'burpees' | 'lunges' | 'sit-ups';
const GUEST_UID = "guest-user-session";

export default function WorkoutsPage() {
  const { db } = useFirebase();
  const { user } = useUser();
  const { toast } = useToast();

  const [exercise, setExercise] = useState<ExerciseType>('push-ups');
  const [isTracking, setIsTracking] = useState(false);
  const [repCount, setRepCount] = useState(0);
  const [feedback, setFeedback] = useState<RepAndFormTrackingOutput | null>(null);
  const [saving, setSaving] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trackingInterval = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setMounted(true);
    return () => {
      if (trackingInterval.current) clearInterval(trackingInterval.current);
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const effectiveUid = user?.uid || GUEST_UID;

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 }
        } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Optical Link Failure",
        description: "Could not initialize hardware camera. Check device permissions.",
      });
      setIsTracking(false);
    }
  };

  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    if (trackingInterval.current) {
      clearInterval(trackingInterval.current);
      trackingInterval.current = null;
    }
  }, []);

  const captureFrame = (): string | null => {
    if (!videoRef.current || !canvasRef.current || videoRef.current.readyState !== 4) return null;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return null;
    
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.5);
  };

  const processFrame = async () => {
    const frame = captureFrame();
    if (!frame) return;

    try {
      const result = await trackRepAndForm({
        exerciseType: exercise,
        frameDataUri: frame,
        currentClientRepCount: repCount,
        currentClientFormFeedback: feedback?.formFeedback || "",
      });
      
      setFeedback(result);
      if (result.repCountIncrement > 0) {
        setRepCount(prev => prev + 1);
      }
    } catch (e) {
      // Silent fail for real-time background analysis
    }
  };

  const toggleTracking = () => {
    if (isTracking) {
      setIsTracking(false);
      stopCamera();
    } else {
      setIsTracking(true);
      startCamera();
      trackingInterval.current = setInterval(processFrame, 3000);
    }
  };

  const saveWorkout = () => {
    if (repCount === 0 || !db) return;
    setSaving(true);
    
    const data = {
      exerciseType: exercise,
      repCount: repCount,
      timestamp: serverTimestamp(),
      userId: effectiveUid
    };

    const workoutsRef = collection(db, 'users', effectiveUid, 'workouts');
    addDoc(workoutsRef, data)
      .then(() => {
        toast({
          title: "Session Synced",
          description: `Logged ${repCount} repetitions of ${exercise} to your metabolic history.`,
        });
        setRepCount(0);
        setFeedback(null);
      })
      .catch(async (error: any) => {
        const permissionError = new FirestorePermissionError({
          path: workoutsRef.path,
          operation: 'create',
          requestResourceData: data,
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setSaving(false);
      });
  };

  if (!mounted) return null;

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center justify-between px-6 border-b border-sidebar-border sticky top-0 z-20 bg-background/80 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-xl font-headline font-bold uppercase tracking-tighter">Kinetic Form Sync</h1>
          </div>
          <Badge className={`${isTracking ? 'bg-primary animate-pulse' : 'bg-secondary'} font-mono text-[10px] tracking-widest uppercase px-3`}>
            {isTracking ? 'SCANNING ACTIVE' : 'SYSTEM READY'}
          </Badge>
        </header>

        <main className="p-6 max-w-6xl mx-auto w-full space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-sidebar-border bg-card/40 overflow-hidden relative shadow-2xl rounded-[2rem]">
                <div className="aspect-video bg-black/40 rounded-3xl overflow-hidden relative group border border-sidebar-border m-2">
                  <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover grayscale-[0.2]" />
                  <canvas ref={canvasRef} className="hidden" />
                  
                  {!isTracking && (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/95 backdrop-blur-xl z-20">
                      <div className="text-center space-y-6 max-w-xs">
                        <div className="p-8 rounded-full bg-primary/10 mx-auto w-fit border border-primary/20 neon-glow-blue">
                          <Camera className="size-12 text-primary" />
                        </div>
                        <h2 className="text-3xl font-headline font-black uppercase tracking-tighter">Initialize Scanner</h2>
                        <p className="text-xs text-muted-foreground italic font-medium">Activate your hardware's optical link for frame-accurate kinetic analysis.</p>
                        <Button onClick={toggleTracking} size="lg" className="w-full bg-primary hover:bg-primary/90 font-black uppercase tracking-widest h-14 rounded-2xl shadow-lg shadow-primary/20">
                          Connect Optical Link
                        </Button>
                      </div>
                    </div>
                  )}

                  {isTracking && feedback && (
                    <div className="absolute top-6 right-6 z-20">
                      <div className={`p-4 rounded-2xl backdrop-blur-xl border ${feedback.isGoodForm ? 'border-emerald-500/50 bg-emerald-500/20' : 'border-amber-500/50 bg-amber-500/20'} space-y-1`}>
                        <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Mechanical Integrity</div>
                        <div className="flex items-center gap-2 font-headline font-bold text-lg">
                          {feedback.isGoodForm ? (
                            <><CheckCircle2 className="size-5 text-emerald-500" /> OPTIMAL</>
                          ) : (
                            <><AlertTriangle className="size-5 text-amber-500" /> CALIBRATING</>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <CardContent className="p-6 flex flex-col md:flex-row gap-4 items-center justify-between bg-secondary/10">
                  <div className="flex gap-4 w-full md:w-auto">
                    <Select value={exercise} onValueChange={(v) => setExercise(v as ExerciseType)} disabled={isTracking}>
                      <SelectTrigger className="w-full md:w-56 bg-background/50 border-sidebar-border font-bold uppercase tracking-widest text-[10px] h-12 rounded-xl">
                        <SelectValue placeholder="Target Protocol" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="push-ups">Push-ups Protocol</SelectItem>
                        <SelectItem value="squats">Squats Protocol</SelectItem>
                        <SelectItem value="sit-ups">Sit-ups Protocol</SelectItem>
                        <SelectItem value="lunges">Lunges Protocol</SelectItem>
                        <SelectItem value="burpees">Burpees Protocol</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button onClick={() => setRepCount(0)} variant="outline" size="icon" disabled={isTracking} className="border-sidebar-border h-12 w-12 rounded-xl">
                      <RotateCcw className="size-5" />
                    </Button>
                  </div>
                  <div className="flex gap-4 w-full md:w-auto">
                    {repCount > 0 && !isTracking && (
                      <Button onClick={saveWorkout} variant="outline" className="flex-1 font-black uppercase tracking-widest text-[10px] h-12 px-8 border-primary/20 hover:bg-primary/5 rounded-xl" disabled={saving}>
                        {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4 mr-2" />}
                        Save Session
                      </Button>
                    )}
                    <Button 
                      onClick={toggleTracking} 
                      variant={isTracking ? "destructive" : "default"}
                      className={isTracking ? "flex-1 font-black uppercase tracking-widest text-[10px] h-12 px-8 rounded-xl" : "flex-1 bg-primary font-black uppercase tracking-widest text-[10px] h-12 px-10 shadow-lg shadow-primary/20 rounded-xl"}
                    >
                      {isTracking ? <><Pause className="size-4 mr-2" /> Terminate Link</> : <><Play className="size-4 mr-2" /> Activate Stream</>}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {feedback && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in slide-in-from-bottom-4 duration-700">
                  <Card className="border-sidebar-border bg-card/30 backdrop-blur-md rounded-3xl">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Biometric Feedback</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="font-medium text-sm leading-relaxed italic text-foreground/90">"{feedback.formFeedback}"</p>
                    </CardContent>
                  </Card>
                  <Card className="border-sidebar-border bg-card/30 backdrop-blur-md rounded-3xl">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-[10px] font-black uppercase tracking-[0.4em] text-accent">Kinetic Warnings</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {feedback.formWarnings.length > 0 ? feedback.formWarnings.map((w, i) => (
                          <div key={i} className="text-xs flex items-center gap-3 text-amber-500 font-bold bg-amber-500/5 p-2 rounded-lg border border-amber-500/10">
                            <AlertTriangle className="size-4 shrink-0" /> {w}
                          </div>
                        )) : (
                          <div className="text-xs text-emerald-500 font-bold flex items-center gap-3 bg-emerald-500/5 p-2 rounded-lg border border-emerald-500/10">
                            <CheckCircle2 className="size-4 shrink-0" /> All mechanical vectors optimal.
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <Card className="bg-primary border-primary overflow-hidden shadow-2xl shadow-primary/30 group rounded-[2.5rem] relative">
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-50" />
                <CardHeader className="pb-0 relative z-10">
                  <CardTitle className="text-primary-foreground/60 text-[10px] font-black uppercase tracking-[0.6em] text-center">Unit Count</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center py-16 relative z-10">
                  <div className="text-[160px] font-headline font-black text-white leading-none tracking-tighter drop-shadow-[0_15px_40px_rgba(0,0,0,0.6)]">
                    {repCount}
                  </div>
                  <div className="text-primary-foreground font-black uppercase tracking-[0.5em] mt-6 text-[10px]">REPETITIONS</div>
                </CardContent>
              </Card>

              <Card className="border-sidebar-border bg-card/30 backdrop-blur-xl rounded-3xl overflow-hidden">
                <CardHeader className="bg-white/5 border-b border-white/5 p-6">
                  <CardTitle className="font-headline text-lg uppercase tracking-tight">Active Protocol</CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground uppercase font-black tracking-widest">Scanner Link</span>
                    <Badge variant="outline" className={`${isTracking ? 'text-primary border-primary/40 bg-primary/10' : 'text-muted-foreground border-sidebar-border'} uppercase font-mono tracking-widest px-3`}>
                      {isTracking ? 'LIVE_STREAM' : 'STANDBY'}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground uppercase font-black tracking-widest">Target Vector</span>
                    <span className="font-black capitalize text-accent tracking-widest">{exercise}</span>
                  </div>
                  <Separator className="bg-white/5" />
                  <p className="text-[9px] uppercase font-black text-muted-foreground tracking-widest leading-relaxed italic">
                    Optical tracking uses high-fidelity vision engines. Ensure adequate lighting for frame-accurate calibration.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
