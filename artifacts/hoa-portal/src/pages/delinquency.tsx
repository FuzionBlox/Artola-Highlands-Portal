import { useGetMyDelinquency, getGetMyDelinquencyQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { Link } from "wouter";

export default function Delinquency() {
  const { data: delinquency, isLoading } = useGetMyDelinquency({ query: { queryKey: getGetMyDelinquencyQueryKey() } });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-serif text-primary">Delinquency Status</h1>
        <Card>
          <CardHeader><Skeleton className="h-6 w-48" /></CardHeader>
          <CardContent><Skeleton className="h-32 w-full" /></CardContent>
        </Card>
      </div>
    );
  }

  const isDelinquent = delinquency?.status === 'delinquent';

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif text-primary tracking-tight">Delinquency Status</h1>
          <p className="text-muted-foreground mt-1">Review your standing with the homeowners association.</p>
        </div>
      </div>

      <Card className={`border-t-4 ${isDelinquent ? 'border-t-destructive shadow-destructive/10' : 'border-t-emerald-500 shadow-emerald-500/10'}`}>
        <CardHeader className="text-center pb-2 pt-8">
          <div className="flex justify-center mb-4">
            {isDelinquent ? (
              <div className="bg-destructive/10 p-4 rounded-full">
                <AlertTriangle className="h-12 w-12 text-destructive" />
              </div>
            ) : (
              <div className="bg-emerald-500/10 p-4 rounded-full">
                <CheckCircle2 className="h-12 w-12 text-emerald-500" />
              </div>
            )}
          </div>
          <CardTitle className="text-2xl">
            Account Status: <span className="capitalize">{delinquency?.status}</span>
          </CardTitle>
          <CardDescription className="text-base max-w-lg mx-auto mt-2">
            {isDelinquent 
              ? "Your account currently has overdue balances. Please review and pay your outstanding invoices to avoid further interest charges."
              : "Thank you! Your account is in good standing with no overdue balances."}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="pt-6 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto mb-8">
            <div className="bg-muted/30 p-6 rounded-lg text-center border">
              <p className="text-sm font-medium text-muted-foreground mb-1">Total Due</p>
              <p className={`text-3xl font-bold ${delinquency?.total_due ? 'text-destructive' : 'text-foreground'}`}>
                ${delinquency?.total_due?.toLocaleString() || '0'}
              </p>
            </div>
            <div className="bg-muted/30 p-6 rounded-lg text-center border">
              <p className="text-sm font-medium text-muted-foreground mb-1">Unpaid Invoices</p>
              <p className="text-3xl font-bold">{delinquency?.invoices_unpaid || 0}</p>
            </div>
            <div className="bg-muted/30 p-6 rounded-lg text-center border">
              <p className="text-sm font-medium text-muted-foreground mb-1">Accumulated Interest</p>
              <p className="text-3xl font-bold">${delinquency?.interest?.toLocaleString() || '0'}</p>
            </div>
          </div>

          {isDelinquent && (
            <div className="flex justify-center">
              <Button size="lg" className="w-full md:w-auto" asChild>
                <Link href="/invoices">View & Pay Invoices</Link>
              </Button>
            </div>
          )}

          <div className="mt-8 bg-blue-500/5 border border-blue-500/20 rounded-lg p-4 flex gap-3 text-sm text-blue-800 dark:text-blue-300 max-w-3xl mx-auto">
            <Info className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <p>
              Delinquency status is updated automatically when invoices become 30 days overdue. 
              Interest is calculated at 2% per month on the principal overdue amount, applying on the first day of each month.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
