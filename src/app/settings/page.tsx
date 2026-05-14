'use client';

import { useEffect, useState } from 'react';
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/nav/app-sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Settings, 
  Loader2, 
  Download, 
  ExternalLink,
  Server,
  Info,
  Gift,
  Apple,
  SmartphoneNfc,
  Rocket,
  SendHorizontal,
  Wallet,
  ShieldCheck,
  CreditCard
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleShowPublishTip = () => {
    toast({
      title: "Publish Protocol",
      description: "Once verification is complete, click the blue 'Publish' button in the top right corner.",
    });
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
            <h1 className="text-xl font-headline font-bold uppercase tracking-tight">System Configuration</h1>
          </div>
        </header>

        <main className="p-6 max-w-4xl mx-auto w-full space-y-8 pb-20">
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Server className="size-5 text-primary" />
              <h2 className="text-sm font-black uppercase tracking-[0.3em] text-muted-foreground">Deployment Intelligence</h2>
            </div>
            
            <Alert className="bg-primary/10 border-primary/20 text-primary rounded-2xl p-6">
              <Info className="h-5 w-5" />
              <AlertTitle className="font-headline font-bold text-lg mb-2">Zero-Cost Launch Protocol ($0 Total)</AlertTitle>
              <AlertDescription className="text-sm leading-relaxed opacity-90">
                Nutri AI is ready. To host for <strong>$0 cost</strong>, ensure you have activated your <strong>$300 Free Credit</strong> in Google Cloud. Google explicitly states: &quot;No automatic charges after trial ends.&quot;
              </AlertDescription>
            </Alert>

            <Card className="border-emerald-500/30 bg-emerald-500/5 rounded-[2rem] overflow-hidden">
              <CardHeader className="p-8 pb-4">
                <div className="flex items-center gap-3 mb-2">
                  <ShieldCheck className="size-6 text-emerald-500" />
                  <CardTitle className="font-headline text-xl uppercase">Student Verification Guide</CardTitle>
                </div>
                <CardDescription className="text-sm text-foreground/80">
                  Google uses verification strictly to confirm you are human. If cards are failing, check if your bank allows international transactions. <strong>No money will be taken from your account.</strong>
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-0 space-y-4">
                <div className="flex flex-col gap-3">
                  <Button 
                    asChild
                    className="w-full bg-emerald-500 hover:bg-emerald-600 font-black uppercase tracking-widest text-[11px] h-14 rounded-2xl"
                  >
                    <a href="https://console.cloud.google.com/billing" target="_blank" rel="noopener noreferrer">
                      Try PayPal or Debit Card <ExternalLink className="size-3 ml-2" />
                    </a>
                  </Button>
                  <p className="text-[10px] text-muted-foreground text-center italic">
                    If PayPal is not showing, it may not be supported in your region. Identity check is always $0.
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-emerald-500/20 bg-emerald-500/5 rounded-[2rem]">
                <CardHeader className="p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Gift className="size-4 text-emerald-500" />
                    <CardTitle className="font-headline text-sm uppercase">1. Credits</CardTitle>
                  </div>
                  <CardDescription className="text-[10px] font-bold">Claim $300 (Hosting Gift Card).</CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-primary/20 bg-primary/5 rounded-[2rem]">
                <CardHeader className="p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <CreditCard className="size-4 text-primary" />
                    <CardTitle className="font-headline text-sm uppercase">2. Verify</CardTitle>
                  </div>
                  <CardDescription className="text-[10px] font-bold">Identity check ($0 charge).</CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-accent/20 bg-accent/5 rounded-[2rem] border-2 animate-pulse cursor-pointer hover:bg-accent/10 transition-colors" onClick={handleShowPublishTip}>
                <CardHeader className="p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <SendHorizontal className="size-4 text-accent" />
                    <CardTitle className="font-headline text-sm uppercase">3. Publish</CardTitle>
                  </div>
                  <CardDescription className="text-[10px] font-bold text-accent">Everyone can see it!</CardDescription>
                </CardHeader>
              </Card>
            </div>

            <Card className="border-sidebar-border bg-card/20 overflow-hidden rounded-[2rem]">
              <CardHeader className="p-8 pb-4">
                <CardTitle className="font-headline text-2xl tracking-tighter uppercase flex items-center gap-3">
                  <Rocket className="size-6 text-primary" />
                  Final Step: Click Publish
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 pt-0 space-y-6">
                <p className="text-sm text-muted-foreground leading-relaxed italic">
                  Look at the <strong>top right corner</strong> of this screen. Click the blue <strong>&quot;Publish&quot;</strong> button to go live once billing is verified. There are NO automatic charges.
                </p>
                <div className="flex gap-4">
                  <Button 
                    asChild
                    variant="outline"
                    className="flex-1 font-black uppercase tracking-widest text-[10px] h-14 rounded-2xl"
                  >
                    <a href="https://console.cloud.google.com/billing/free-trial" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center w-full h-full">
                      Link Verification ($0 Cost) <ExternalLink className="size-3 ml-2" />
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </section>

          <Card className="border-primary/20 bg-primary/5 neon-glow-blue overflow-hidden rounded-[2rem]">
            <CardHeader className="p-8">
              <div className="space-y-2">
                <Badge className="bg-primary text-white font-black tracking-widest text-[9px] uppercase px-3 py-1">Mobile Web Access</Badge>
                <CardTitle className="font-headline text-3xl tracking-tighter uppercase flex items-center gap-3">
                  <Download className="size-8 text-primary" />
                  Download Nutri AI
                </CardTitle>
                <CardDescription className="text-sm font-medium italic">Install this app to your home screen after you publish the link.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl bg-background/40 border border-primary/20 space-y-4">
                  <div className="flex items-center gap-3">
                    <Apple className="size-5 text-white" />
                    <span className="font-bold text-sm uppercase tracking-wider">iOS (Safari)</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">Tap &apos;Share&apos; &gt; &apos;Add to Home Screen&apos;.</p>
                </div>

                <div className="p-6 rounded-2xl bg-background/40 border border-accent/20 space-y-4">
                  <div className="flex items-center gap-3">
                    <SmartphoneNfc className="size-5 text-accent" />
                    <span className="font-bold text-sm uppercase tracking-wider">Android (Chrome)</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">Tap menu (⋮) &gt; &apos;Install App&apos;.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
