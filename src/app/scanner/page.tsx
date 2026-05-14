
"use client";

import { useState, useRef, useEffect } from "react";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/nav/app-sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, Upload, Loader2, Sparkles, CheckCircle2, AlertCircle, Save } from "lucide-react";
import { scanMeal, type NutriScannerOutput } from "@/ai/flows/nutri-scanner-flow";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useFirebase, useUser } from "@/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError, type SecurityRuleContext } from "@/firebase/errors";

const GUEST_UID = "guest-user-session";

export default function ScannerPage() {
  const { db } = useFirebase();
  const { user } = useUser();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<NutriScannerOutput | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [clarification, setClarification] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const effectiveUid = user?.uid || GUEST_UID;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleScan = async (clarifyingResponse?: string) => {
    if (!image) return;
    setLoading(true);
    try {
      const output = await scanMeal({
        photoDataUri: image,
        clarifyingQuestionResponse: clarifyingResponse,
      });
      setResult(output);
      setClarification("");
    } catch (error) {
      console.error("Scan failed", error);
    } finally {
      setLoading(false);
    }
  };

  const saveToLog = () => {
    if (!result || !result.calories || !db) return;
    setSaving(true);
    
    const data = {
      foodName: result.identifiedFood,
      calories: result.calories,
      protein: result.protein,
      carbs: result.carbs,
      fat: result.fat,
      portionSize: result.portionSizeEstimate,
      timestamp: serverTimestamp(),
    };

    const mealsRef = collection(db, 'users', effectiveUid, 'meals');
    addDoc(mealsRef, data)
      .then(() => {
        toast({
          title: "Meal Logged",
          description: `${result.identifiedFood} has been added to your daily intake.`,
        });
        setResult(null);
        setImage(null);
      })
      .catch(async (error: any) => {
        const permissionError = new FirestorePermissionError({
          path: mealsRef.path,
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
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-6 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-xl font-headline font-bold">Nutri-Scanner</h1>
          </div>
        </header>

        <main className="p-6 max-w-4xl mx-auto w-full space-y-6">
          <Card className="border-sidebar-border bg-card/50 overflow-hidden">
            <CardHeader>
              <CardTitle className="font-headline">Visionary Analysis</CardTitle>
              <CardDescription>Snap a photo of your meal for instant macro breakdown.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div 
                className="relative aspect-video rounded-2xl bg-secondary/30 border-2 border-dashed border-sidebar-border flex flex-col items-center justify-center cursor-pointer group hover:border-primary/50 transition-colors overflow-hidden"
                onClick={() => !image && fileInputRef.current?.click()}
              >
                {image ? (
                  <img src={image} alt="Meal preview" className="object-cover w-full h-full" />
                ) : (
                  <>
                    <div className="p-4 bg-primary/10 rounded-full mb-4 group-hover:scale-110 transition-transform">
                      <Camera className="size-8 text-primary" />
                    </div>
                    <p className="font-medium text-muted-foreground">Drop meal photo here or click to upload</p>
                  </>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleFileChange} 
                />
              </div>

              <div className="flex gap-4">
                <Button 
                  onClick={() => fileInputRef.current?.click()} 
                  variant="outline" 
                  className="flex-1"
                >
                  <Upload className="size-4 mr-2" />
                  Change Image
                </Button>
                <Button 
                  onClick={() => handleScan()} 
                  disabled={!image || loading} 
                  className="flex-1 bg-primary hover:bg-primary/90"
                >
                  {loading ? <Loader2 className="size-4 mr-2 animate-spin" /> : <Sparkles className="size-4 mr-2" />}
                  Identify Meal
                </Button>
              </div>
            </CardContent>
          </Card>

          {result && (
            <Card className="border-sidebar-border bg-card animate-in fade-in slide-in-from-bottom-4">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="font-headline text-2xl">{result.identifiedFood}</CardTitle>
                  <CardDescription>Estimated Portion: {result.portionSizeEstimate}</CardDescription>
                </div>
                <Badge variant="outline" className="border-emerald-500 text-emerald-500 bg-emerald-500/10">
                  <CheckCircle2 className="size-3 mr-1" />
                  AI Verified
                </Badge>
              </CardHeader>
              <CardContent className="space-y-6">
                {result.clarifyingQuestion && (
                  <div className="p-4 rounded-xl bg-accent/10 border border-accent/20 space-y-3">
                    <p className="text-sm flex items-start gap-2">
                      <AlertCircle className="size-4 text-accent shrink-0 mt-0.5" />
                      {result.clarifyingQuestion}
                    </p>
                    <div className="flex gap-2">
                      <Input 
                        placeholder="Type your response..." 
                        value={clarification}
                        onChange={(e) => setClarification(e.target.value)}
                        className="bg-background"
                      />
                      <Button onClick={() => handleScan(clarification)} disabled={loading}>
                        Refine
                      </Button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <MacroStat label="Calories" value={result.calories} unit="kcal" color="bg-primary" />
                  <MacroStat label="Protein" value={result.protein} unit="g" color="bg-accent" />
                  <MacroStat label="Carbs" value={result.carbs} unit="g" color="bg-amber-500" />
                  <MacroStat label="Fat" value={result.fat} unit="g" color="bg-rose-500" />
                </div>

                <div className="pt-4 border-t border-sidebar-border">
                  <Button 
                    variant="default" 
                    className="w-full bg-primary font-bold h-12" 
                    onClick={saveToLog}
                    disabled={saving || !result.calories}
                  >
                    {saving ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Save className="mr-2 size-4" />}
                    Add to Daily Log
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

function MacroStat({ label, value, unit, color }: { label: string, value: number | null, unit: string, color: string }) {
  return (
    <div className="space-y-2 text-center p-3 rounded-xl bg-secondary/30">
      <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{label}</div>
      <div className="text-2xl font-headline font-black">
        {value === null ? "..." : value}
        <span className="text-sm font-medium ml-1 text-muted-foreground">{unit}</span>
      </div>
      <div className={`h-1 w-full rounded-full ${color} opacity-20`} />
    </div>
  );
}
