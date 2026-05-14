"use client";

import { useState, useEffect } from 'react';
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/nav/app-sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity, Loader2, TrendingUp, Heart, Zap, Bluetooth, BluetoothOff, BluetoothConnected, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

export default function MetricsPage() {
  const [mounted, setMounted] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleBluetoothSync = () => {
    setIsSyncing(true);
    setSyncProgress(0);
    
    const interval = setInterval(() => {
      setSyncProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSyncing(false);
          setIsConnected(true);
          return 100;
        }
        return prev + 5;
      });
    }, 100);
  };

  if (!mounted) {
    return (
      <div className="min-h-svh flex items-center justify-center bg-[#050505]">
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
            <h1 className="text-xl font-headline font-bold uppercase tracking-tight">Bio-Metric Telemetry</h1>
          </div>
          <Badge variant={isConnected ? "default" : "outline"} className="gap-2 bg-background/50 border-sidebar-border uppercase tracking-widest text-[10px] font-black">
            {isConnected ? <BluetoothConnected className="size-3 text-emerald-500" /> : <BluetoothOff className="size-3" />}
            {isConnected ? "TELEMETRY LINKED" : "NO STREAM"}
          </Badge>
        </header>

        <main className="p-6 max-w-6xl mx-auto w-full space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-primary/5 border-primary/20 neon-glow-blue backdrop-blur-md">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                  <Heart className="size-4" /> Cardiac Waveform
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-headline font-black">72<span className="text-sm font-medium ml-1">BPM</span></div>
                <p className="text-xs text-muted-foreground mt-1 uppercase font-bold tracking-tight">Resting Heart Rate (Live Sync)</p>
              </CardContent>
            </Card>
            <Card className="bg-accent/5 border-accent/20 neon-glow-green backdrop-blur-md">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-accent flex items-center gap-2">
                  <TrendingUp className="size-4" /> Metabolic Flux
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-headline font-black">94<span className="text-sm font-medium ml-1">%</span></div>
                <p className="text-xs text-muted-foreground mt-1 uppercase font-bold tracking-tight">Efficiency Coefficient</p>
              </CardContent>
            </Card>
            <Card className="bg-amber-500/5 border-amber-500/20 shadow-[0_0_20px_rgba(245,158,11,0.1)] backdrop-blur-md">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-amber-500 flex items-center gap-2">
                  <Zap className="size-4" /> Bio-Recovery
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-headline font-black">88<span className="text-sm font-medium ml-1">%</span></div>
                <p className="text-xs text-muted-foreground mt-1 uppercase font-bold tracking-tight">System Kinetic Readiness</p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-sidebar-border bg-card/30 backdrop-blur-xl rounded-[2rem] overflow-hidden shadow-2xl">
            <CardHeader className="p-8">
              <CardTitle className="font-headline flex items-center gap-3 uppercase tracking-tight text-2xl">
                <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20">
                  <Bluetooth className="size-6 text-primary" />
                </div>
                Bluetooth Telemetry Link
              </CardTitle>
              <CardDescription className="text-xs font-black uppercase tracking-widest text-muted-foreground mt-2">Establish high-fidelity data streams from your Nutri-Link wearables.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
              {isSyncing ? (
                <div className="space-y-4 py-8">
                  <div className="flex justify-between items-center text-sm font-bold uppercase tracking-tighter">
                    <span className="animate-pulse text-primary flex items-center gap-2">
                      <RefreshCw className="size-4 animate-spin" />
                      Encrypted Handshake...
                    </span>
                    <span className="font-mono">{syncProgress}%</span>
                  </div>
                  <Progress value={syncProgress} className="h-3 bg-secondary rounded-full overflow-hidden" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">
                    Synchronizing metabolic packet stream...
                  </p>
                </div>
              ) : isConnected ? (
                <div className="flex flex-col items-center justify-center py-12 text-center space-y-8 animate-in fade-in zoom-in duration-500">
                  <div className="p-12 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shadow-2xl shadow-emerald-500/20 animate-breathing">
                    <BluetoothConnected className="size-20" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-headline font-black text-3xl uppercase tracking-tighter text-emerald-500">Metabolic Stream Active</h3>
                    <p className="text-sm text-muted-foreground max-w-sm mx-auto font-medium italic">Your biometric hardware is currently streaming high-fidelity metabolic packets to the Nutri AI core.</p>
                  </div>
                  <Button variant="outline" onClick={() => setIsConnected(false)} className="border-emerald-500/30 hover:bg-emerald-500/10 font-black uppercase tracking-widest text-[10px] px-12 h-12 rounded-full">Terminate Link</Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center space-y-8">
                  <div className="p-12 rounded-full bg-secondary/50 border border-sidebar-border group hover:border-primary/50 transition-colors">
                    <Bluetooth className="size-20 text-muted-foreground opacity-20 group-hover:opacity-40 transition-opacity" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-headline font-black text-3xl uppercase tracking-tighter">Hardware Interface Standby</h3>
                    <p className="text-sm text-muted-foreground max-w-sm mx-auto font-medium italic">Initialize a Bluetooth scan to link your biometric hardware with the health engine.</p>
                  </div>
                  <Button onClick={handleBluetoothSync} className="bg-primary hover:bg-primary/90 h-16 px-12 font-black shadow-2xl shadow-primary/30 uppercase tracking-[0.3em] text-[10px] rounded-2xl transition-all hover:scale-105 active:scale-95">
                    Scan for Biometric Hardware
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-sidebar-border bg-card/30 backdrop-blur-md rounded-[2rem]">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="font-headline flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                <Activity className="size-4 text-accent" />
                Live Pulse Signal Visualization
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0">
              <div className="h-48 flex items-center justify-center border border-dashed border-sidebar-border rounded-[2rem] bg-background/40 overflow-hidden relative shadow-inner">
                {!isConnected ? (
                  <p className="text-xs text-muted-foreground italic font-medium tracking-wide uppercase">Awaiting telemetry handshake for signal analysis...</p>
                ) : (
                  <div className="w-full h-full p-8 flex items-end gap-1 px-12">
                    {[40, 65, 30, 85, 50, 95, 45, 75, 60, 90, 40, 70, 55, 80, 45, 100, 35, 65, 45, 75, 55, 85].map((h, i) => (
                      <div 
                        key={i} 
                        className="flex-1 bg-gradient-to-t from-primary/30 to-primary/80 rounded-t-lg animate-pulse shadow-[0_-5px_15px_rgba(0,163,255,0.4)]" 
                        style={{ height: `${h}%`, animationDelay: `${i * 100}ms` }} 
                      />
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
