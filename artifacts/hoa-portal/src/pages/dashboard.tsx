import { useGetMe, getGetMeQueryKey, useGetMyDelinquency, getGetMyDelinquencyQueryKey, useListInvoices, getListInvoicesQueryKey, useListPayments, getListPaymentsQueryKey, useGetFees, getGetFeesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, CheckCircle2, Home, Receipt, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { data: me, isLoading: isLoadingMe } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  const { data: delinquency, isLoading: isLoadingDelinquency } = useGetMyDelinquency({ query: { queryKey: getGetMyDelinquencyQueryKey() } });
  const { data: invoices, isLoading: isLoadingInvoices } = useListInvoices({ query: { queryKey: getListInvoicesQueryKey() } });
  const { data: payments, isLoading: isLoadingPayments } = useListPayments({ query: { queryKey: getListPaymentsQueryKey() } });
  const { data: fees, isLoading: isLoadingFees } = useGetFees({ query: { queryKey: getGetFeesQueryKey() } });

  const unpaidInvoices = invoices?.filter(i => i.status === "unpaid" || i.status === "overdue") || [];
  const recentPayments = payments?.slice(0, 5) || [];

  if (isLoadingMe || isLoadingDelinquency || isLoadingInvoices || isLoadingPayments || isLoadingFees) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-serif text-primary tracking-tight">Dashboard</h1>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-serif text-primary tracking-tight">Welcome, {me?.name}</h1>
        <p className="text-muted-foreground mt-1">Here is the overview of your properties and accounts.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-primary">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Your Properties</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{me?.lots?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Registered Lots</p>
          </CardContent>
        </Card>

        <Card className={`border-l-4 ${delinquency?.status === 'current' ? 'border-l-emerald-500' : 'border-l-destructive'}`}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Account Status</CardTitle>
            {delinquency?.status === 'current' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            ) : (
              <AlertCircle className="h-4 w-4 text-destructive" />
            )}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{delinquency?.status || 'Unknown'}</div>
            {delinquency?.total_due ? (
              <p className="text-xs text-destructive font-medium">${delinquency.total_due.toLocaleString()} Due</p>
            ) : (
              <p className="text-xs text-emerald-600 font-medium">Up to date</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Unpaid Invoices</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unpaidInvoices.length}</div>
            <p className="text-xs text-muted-foreground">Awaiting payment</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Current Fees ({fees?.year})</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">${fees?.ordinary?.house || 0} / ${fees?.ordinary?.vacant || 0}</div>
            <p className="text-xs text-muted-foreground">House / Vacant lot</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Action Required</CardTitle>
              <CardDescription>Your outstanding invoices</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/invoices">View All</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {unpaidInvoices.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-center text-muted-foreground">
                <CheckCircle2 className="h-8 w-8 text-emerald-500 mb-2 opacity-50" />
                <p>No outstanding invoices</p>
              </div>
            ) : (
              <div className="space-y-4">
                {unpaidInvoices.slice(0, 4).map((invoice) => (
                  <div key={invoice.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                    <div>
                      <p className="font-medium">Period: {invoice.period}</p>
                      <p className="text-sm text-muted-foreground">Lot #{invoice.lot_id}</p>
                    </div>
                    <div className="text-right flex flex-col items-end gap-1">
                      <span className="font-bold">${invoice.amount.toLocaleString()}</span>
                      <Badge variant={invoice.status === 'overdue' ? 'destructive' : 'secondary'}>
                        {invoice.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Payments</CardTitle>
              <CardDescription>Your last 5 transactions</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/payments">View All</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentPayments.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-center text-muted-foreground">
                <Receipt className="h-8 w-8 mb-2 opacity-20" />
                <p>No recent payments</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentPayments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-medium">
                        {new Date(payment.paid_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>${payment.amount.toLocaleString()}</TableCell>
                      <TableCell className="capitalize">{payment.method}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
