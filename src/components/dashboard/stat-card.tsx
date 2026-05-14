
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  trend?: string;
  trendType?: "positive" | "negative" | "neutral";
  className?: string;
}

export function StatCard({
  title,
  value,
  unit,
  icon: Icon,
  trend,
  trendType = "neutral",
  className,
}: StatCardProps) {
  return (
    <Card className={cn("overflow-hidden border-sidebar-border bg-card/50 backdrop-blur-sm", className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground font-headline uppercase tracking-wider">
          {title}
        </CardTitle>
        <div className="bg-secondary p-2 rounded-full">
          <Icon className="size-4 text-primary" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-1">
          <div className="text-3xl font-bold font-headline">{value}</div>
          {unit && <div className="text-xs text-muted-foreground font-medium">{unit}</div>}
        </div>
        {trend && (
          <p className={cn(
            "text-xs mt-1 font-medium",
            trendType === "positive" && "text-emerald-400",
            trendType === "negative" && "text-rose-400",
            trendType === "neutral" && "text-muted-foreground"
          )}>
            {trend}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
