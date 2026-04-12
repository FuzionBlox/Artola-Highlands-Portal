import { useState } from "react";
import { useListInvoices, getListInvoicesQueryKey, usePayInvoice } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Receipt } from "lucide-react";

const paySchema = z.object({
  amount: z.coerce.number().positive("Amount must be positive"),
  method: z.string().min(1, "Payment method is required"),
  reference: z.string().optional(),
});

export default function Invoices() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: invoices, isLoading } = useListInvoices({ query: { queryKey: getListInvoicesQueryKey() } });
  const payInvoiceMutation = usePayInvoice();

  const [payingInvoiceId, setPayingInvoiceId] = useState<number | null>(null);

  const form = useForm<z.infer<typeof paySchema>>({
    resolver: zodResolver(paySchema),
    defaultValues: {
      amount: 0,
      method: "bank_transfer",
      reference: "",
    },
  });

  const handlePayClick = (invoice: any) => {
    form.reset({ amount: invoice.amount + invoice.iva, method: "bank_transfer", reference: "" });
    setPayingInvoiceId(invoice.id);
  };

  const onSubmit = (values: z.infer<typeof paySchema>) => {
    if (!payingInvoiceId) return;
    payInvoiceMutation.mutate({
      id: payingInvoiceId,
      data: values,
    }, {
      onSuccess: () => {
        toast({ title: "Payment recorded successfully" });
        setPayingInvoiceId(null);
        queryClient.invalidateQueries({ queryKey: getListInvoicesQueryKey() });
      },
      onError: (err: any) => {
        toast({ title: "Payment failed", description: err.message, variant: "destructive" });
      }
    });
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

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif text-primary tracking-tight">Invoices</h1>
          <p className="text-muted-foreground mt-1">Manage your outstanding and paid invoices.</p>
        </div>
        <Receipt className="h-8 w-8 text-muted-foreground opacity-20" />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Period</TableHead>
                <TableHead>Lot</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>IVA</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right pr-6">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                    No invoices found.
                  </TableCell>
                </TableRow>
              ) : (
                invoices?.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium pl-6">{invoice.period}</TableCell>
                    <TableCell>Lot {invoice.lot_id}</TableCell>
                    <TableCell>${invoice.amount.toLocaleString()}</TableCell>
                    <TableCell>${invoice.iva.toLocaleString()}</TableCell>
                    <TableCell className="font-bold">${(invoice.amount + invoice.iva).toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={invoice.status === 'unpaid' ? 'secondary' : invoice.status === 'overdue' ? 'destructive' : 'default'}>
                        {invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      {(invoice.status === 'unpaid' || invoice.status === 'overdue') && (
                        <Button size="sm" onClick={() => handlePayClick(invoice)}>Pay</Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!payingInvoiceId} onOpenChange={(open) => !open && setPayingInvoiceId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pay Invoice</DialogTitle>
            <DialogDescription>Record a payment for this invoice.</DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount to Pay</FormLabel>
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
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select a method" /></SelectTrigger>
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
                    <FormLabel>Reference / Transaction ID</FormLabel>
                    <FormControl>
                      <Input placeholder="Optional" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={payInvoiceMutation.isPending}>
                {payInvoiceMutation.isPending ? "Processing..." : "Submit Payment"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
