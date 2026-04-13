import { useState } from "react";
import {
  useListInvoices, getListInvoicesQueryKey,
  usePayInvoice,
  useGenerateInvoices,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Receipt, PlusCircle, CreditCard } from "lucide-react";

const paySchema = z.object({
  amount: z.coerce.number().positive("Amount must be positive"),
  method: z.string().min(1, "Payment method is required"),
  reference: z.string().optional(),
});

const generateSchema = z.object({
  period: z.string().regex(/^\d{4}-\d{2}$/, "Must be YYYY-MM format"),
  type: z.enum(["ordinary", "extraordinary"]),
});

function GenerateInvoicesDialog({ onGenerated }: { onGenerated: () => void }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const generateMutation = useGenerateInvoices();

  const form = useForm<z.infer<typeof generateSchema>>({
    resolver: zodResolver(generateSchema),
    defaultValues: {
      period: new Date().toISOString().substring(0, 7),
      type: "ordinary",
    },
  });

  const onSubmit = (values: z.infer<typeof generateSchema>) => {
    generateMutation.mutate({ data: values }, {
      onSuccess: (data) => {
        toast({ title: `Generated ${data.created} invoice(s) for ${data.period}` });
        setOpen(false);
        form.reset({ period: new Date().toISOString().substring(0, 7), type: "ordinary" });
        onGenerated();
      },
      onError: (err: any) => {
        toast({ title: "Generation failed", description: err.message, variant: "destructive" });
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <PlusCircle className="h-4 w-4" />
          Generate Invoices
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Generate Batch Invoices</DialogTitle>
          <DialogDescription>
            Creates one invoice per lot for the selected period based on the current fee schedule.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="period"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Period (YYYY-MM)</FormLabel>
                  <FormControl>
                    <Input placeholder="2025-06" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Invoice Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="ordinary">Ordinary (Monthly Dues)</SelectItem>
                      <SelectItem value="extraordinary">Extraordinary (Special Assessment)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={generateMutation.isPending}>
              {generateMutation.isPending ? "Generating..." : "Generate"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function Invoices() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { isAdmin } = useAuth();
  const { data: invoices, isLoading } = useListInvoices({ query: { queryKey: getListInvoicesQueryKey() } });
  const payInvoiceMutation = usePayInvoice();

  const [payingInvoice, setPayingInvoice] = useState<{ id: number; total: number } | null>(null);

  const form = useForm<z.infer<typeof paySchema>>({
    resolver: zodResolver(paySchema),
    defaultValues: {
      amount: 0,
      method: "bank_transfer",
      reference: "",
    },
  });

  const handlePayClick = (invoice: any) => {
    const total = Number(invoice.amount) + Number(invoice.iva);
    form.reset({ amount: total, method: "bank_transfer", reference: "" });
    setPayingInvoice({ id: invoice.id, total });
  };

  const onSubmit = (values: z.infer<typeof paySchema>) => {
    if (!payingInvoice) return;
    payInvoiceMutation.mutate({
      id: payingInvoice.id,
      data: values,
    }, {
      onSuccess: () => {
        toast({ title: "Payment recorded successfully" });
        setPayingInvoice(null);
        queryClient.invalidateQueries({ queryKey: getListInvoicesQueryKey() });
      },
      onError: (err: any) => {
        toast({ title: "Payment failed", description: err.message, variant: "destructive" });
      },
    });
  };

  const handleGenerated = () => {
    queryClient.invalidateQueries({ queryKey: getListInvoicesQueryKey() });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-serif text-primary">Invoices</h1>
        <Card>
          <CardHeader><Skeleton className="h-6 w-32" /></CardHeader>
          <CardContent><Skeleton className="h-64 w-full" /></CardContent>
        </Card>
      </div>
    );
  }

  const hasInvoices = (invoices?.length ?? 0) > 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif text-primary tracking-tight">Invoices</h1>
          <p className="text-muted-foreground mt-1">View and pay your outstanding invoices.</p>
        </div>
        {isAdmin && <GenerateInvoicesDialog onGenerated={handleGenerated} />}
      </div>

      {!hasInvoices ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground gap-4">
          <Receipt className="h-12 w-12 opacity-20" />
          <div>
            <p className="font-medium text-foreground">No invoices yet</p>
            {isAdmin ? (
              <p className="text-sm mt-1">
                Use <span className="font-semibold text-primary">Generate Invoices</span> above to create invoices for all owners.
              </p>
            ) : (
              <p className="text-sm mt-1">No invoices have been issued for your account yet.</p>
            )}
          </div>
          {isAdmin && (
            <GenerateInvoicesDialog onGenerated={handleGenerated} />
          )}
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Period</TableHead>
                  <TableHead>Lot</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>IVA (13%)</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right pr-6">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices?.map((invoice) => {
                  const total = Number(invoice.amount) + Number(invoice.iva);
                  return (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium pl-6">{invoice.period}</TableCell>
                      <TableCell>Lot {invoice.lot_id}</TableCell>
                      <TableCell>${Number(invoice.amount).toFixed(2)}</TableCell>
                      <TableCell>${Number(invoice.iva).toFixed(2)}</TableCell>
                      <TableCell className="font-bold">${total.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            invoice.status === "paid" ? "default" :
                            invoice.status === "overdue" ? "destructive" : "secondary"
                          }
                        >
                          {invoice.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        {(invoice.status === "unpaid" || invoice.status === "overdue") && (
                          <Button size="sm" className="gap-1" onClick={() => handlePayClick(invoice)}>
                            <CreditCard className="h-3 w-3" />
                            Pay
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Pay Invoice Dialog */}
      <Dialog open={!!payingInvoice} onOpenChange={(open) => !open && setPayingInvoice(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              Enter the payment details for this invoice (total: ${payingInvoice?.total.toFixed(2)}).
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount Paid ($)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="method"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Payment Method</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                        <SelectItem value="sinpe_movil">SINPE Móvil</SelectItem>
                        <SelectItem value="credit_card">Credit Card</SelectItem>
                        <SelectItem value="cash">Cash</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="reference"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reference / Transaction ID <span className="text-muted-foreground">(optional)</span></FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. SINPE-1234, LAFISE-001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={payInvoiceMutation.isPending}>
                {payInvoiceMutation.isPending ? "Processing..." : "Confirm Payment"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
