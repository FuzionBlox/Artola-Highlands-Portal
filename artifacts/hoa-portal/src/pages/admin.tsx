import { useState } from "react";
import { 
  useGetMe, getGetMeQueryKey,
  useGetFees, getGetFeesQueryKey,
  useCreateOrUpdateFees,
  useGenerateInvoices,
  useCreateOrUpdateProject,
  getListProjectsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings, Users, DollarSign, Receipt, FolderKanban } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

// Schemas
const feeSchema = z.object({
  year: z.coerce.number().min(2000),
  ordinary_house: z.coerce.number().min(0),
  ordinary_vacant: z.coerce.number().min(0),
});

const invoiceGenSchema = z.object({
  period: z.string().regex(/^\d{4}-\d{2}$/, "Must be YYYY-MM format"),
  type: z.enum(["ordinary", "extraordinary"]),
});

const projectSchema = z.object({
  name: z.string().min(1, "Name is required"),
  status: z.enum(["planned", "in_progress", "completed", "on_hold"]),
  budget: z.coerce.number().min(0),
  spent: z.coerce.number().min(0).default(0),
});

export default function Admin() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: me } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  const { data: fees } = useGetFees({ query: { queryKey: getGetFeesQueryKey() } });

  const updateFeesMutation = useCreateOrUpdateFees();
  const genInvoicesMutation = useGenerateInvoices();
  const createProjectMutation = useCreateOrUpdateProject();

  const feeForm = useForm<z.infer<typeof feeSchema>>({
    resolver: zodResolver(feeSchema),
    values: {
      year: fees?.year || new Date().getFullYear(),
      ordinary_house: fees?.ordinary?.house || 0,
      ordinary_vacant: fees?.ordinary?.vacant || 0,
    },
  });

  const invoiceForm = useForm<z.infer<typeof invoiceGenSchema>>({
    resolver: zodResolver(invoiceGenSchema),
    defaultValues: {
      period: new Date().toISOString().substring(0, 7),
      type: "ordinary",
    },
  });

  const projectForm = useForm<z.infer<typeof projectSchema>>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: "",
      status: "planned",
      budget: 0,
      spent: 0,
    },
  });

  const onUpdateFees = (values: z.infer<typeof feeSchema>) => {
    updateFeesMutation.mutate({ data: values }, {
      onSuccess: () => {
        toast({ title: "Fees updated successfully" });
        queryClient.invalidateQueries({ queryKey: getGetFeesQueryKey() });
      },
      onError: (err: any) => toast({ title: "Failed to update fees", description: err.message, variant: "destructive" })
    });
  };

  const onGenInvoices = (values: z.infer<typeof invoiceGenSchema>) => {
    genInvoicesMutation.mutate({ data: values }, {
      onSuccess: (data) => {
        toast({ title: `Generated ${data.created} invoices for ${data.period}` });
      },
      onError: (err: any) => toast({ title: "Failed to generate invoices", description: err.message, variant: "destructive" })
    });
  };

  const onCreateProject = (values: z.infer<typeof projectSchema>) => {
    createProjectMutation.mutate({ data: values }, {
      onSuccess: () => {
        toast({ title: "Project created successfully" });
        projectForm.reset();
        queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey() });
      },
      onError: (err: any) => toast({ title: "Failed to create project", description: err.message, variant: "destructive" })
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif text-primary tracking-tight">HOA Administration</h1>
          <p className="text-muted-foreground mt-1">Manage global settings, generation, and community records.</p>
        </div>
        <Settings className="h-8 w-8 text-muted-foreground opacity-20" />
      </div>

      <Tabs defaultValue="owners" className="w-full">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto">
          <TabsTrigger value="owners"><Users className="h-4 w-4 mr-2" /> Owners</TabsTrigger>
          <TabsTrigger value="fees"><DollarSign className="h-4 w-4 mr-2" /> Fees</TabsTrigger>
          <TabsTrigger value="invoices"><Receipt className="h-4 w-4 mr-2" /> Invoices</TabsTrigger>
          <TabsTrigger value="projects"><FolderKanban className="h-4 w-4 mr-2" /> Projects</TabsTrigger>
        </TabsList>
        
        <TabsContent value="owners" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Logged In Admin Owner Profile</CardTitle>
              <CardDescription>Viewing the detailed lots assigned to the current administrator.</CardDescription>
            </CardHeader>
            <CardContent>
              {me ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Name</p>
                      <p className="text-lg">{me.name}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Email</p>
                      <p className="text-lg">{me.email}</p>
                    </div>
                  </div>
                  <h4 className="font-semibold text-primary pt-4 border-t">Assigned Lots</h4>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Lot Number</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {me.lots?.map((lot) => (
                        <TableRow key={lot.id}>
                          <TableCell>{lot.id}</TableCell>
                          <TableCell className="font-medium">Lot {lot.lot_number}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">{lot.status}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                      {(!me.lots || me.lots.length === 0) && (
                        <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground">No lots assigned</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <p className="text-muted-foreground">Loading profile...</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="fees" className="mt-6">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Fee Schedule</CardTitle>
              <CardDescription>Update the base fee structure for the year.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...feeForm}>
                <form onSubmit={feeForm.handleSubmit(onUpdateFees)} className="space-y-6">
                  <FormField
                    control={feeForm.control}
                    name="year"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Active Year</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={feeForm.control}
                      name="ordinary_house"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>House Fee ($)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={feeForm.control}
                      name="ordinary_vacant"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Vacant Lot Fee ($)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button type="submit" disabled={updateFeesMutation.isPending}>
                    {updateFeesMutation.isPending ? "Saving..." : "Save Fee Schedule"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices" className="mt-6">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Generate Batch Invoices</CardTitle>
              <CardDescription>Generate recurring invoices for all owners simultaneously based on current fee schedule.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...invoiceForm}>
                <form onSubmit={invoiceForm.handleSubmit(onGenInvoices)} className="space-y-6">
                  <FormField
                    control={invoiceForm.control}
                    name="period"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Period (YYYY-MM)</FormLabel>
                        <FormControl>
                          <Input placeholder="2023-10" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={invoiceForm.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Invoice Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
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
                  <Button type="submit" disabled={genInvoicesMutation.isPending}>
                    {genInvoicesMutation.isPending ? "Generating..." : "Generate Invoices"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="projects" className="mt-6">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Create New Project</CardTitle>
              <CardDescription>Initialize a new community improvement project to track budget and status.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...projectForm}>
                <form onSubmit={projectForm.handleSubmit(onCreateProject)} className="space-y-6">
                  <FormField
                    control={projectForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Project Name</FormLabel>
                        <FormControl>
                          <Input placeholder="E.g., Road Resurfacing Phase 2" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={projectForm.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="planned">Planned</SelectItem>
                            <SelectItem value="in_progress">In Progress</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="on_hold">On Hold</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={projectForm.control}
                      name="budget"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Budget ($)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={projectForm.control}
                      name="spent"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Currently Spent ($)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button type="submit" disabled={createProjectMutation.isPending}>
                    {createProjectMutation.isPending ? "Creating..." : "Create Project"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
