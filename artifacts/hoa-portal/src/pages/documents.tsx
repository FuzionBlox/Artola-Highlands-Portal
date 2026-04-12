import { useListDocuments, getListDocumentsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Download } from "lucide-react";

export default function Documents() {
  const { data: documents, isLoading } = useListDocuments({ query: { queryKey: getListDocumentsQueryKey() } });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-serif text-primary">Documents</h1>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif text-primary tracking-tight">HOA Documents</h1>
          <p className="text-muted-foreground mt-1">Access official minutes, budgets, and reports.</p>
        </div>
        <FileText className="h-8 w-8 text-muted-foreground opacity-20" />
      </div>

      {documents?.length === 0 ? (
        <Card className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
          <FileText className="h-12 w-12 mb-4 opacity-20" />
          <p>No documents available yet.</p>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {documents?.map((doc) => (
            <Card key={doc.id} className="flex flex-col">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <Badge variant="outline" className="capitalize mb-2">
                    {doc.type}
                  </Badge>
                  <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                    {doc.language.toUpperCase()}
                  </span>
                </div>
                <CardTitle className="text-xl">{doc.title}</CardTitle>
                <CardDescription>{new Date(doc.date).toLocaleDateString()}</CardDescription>
              </CardHeader>
              <CardFooter className="mt-auto pt-4">
                <Button variant="secondary" className="w-full gap-2" asChild>
                  <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                    <Download className="h-4 w-4" />
                    Download File
                  </a>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
