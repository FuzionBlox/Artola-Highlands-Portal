import { useListProjects, getListProjectsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { FolderKanban, Calendar } from "lucide-react";

export default function Projects() {
  const { data: projects, isLoading } = useListProjects({ query: { queryKey: getListProjectsQueryKey() } });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-serif text-primary">Community Projects</h1>
        <div className="grid gap-6 lg:grid-cols-2">
          {[1, 2].map(i => <Skeleton key={i} className="h-64 w-full" />)}
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-emerald-500 hover:bg-emerald-600';
      case 'in_progress': return 'bg-blue-500 hover:bg-blue-600';
      case 'planned': return 'bg-amber-500 hover:bg-amber-600';
      case 'on_hold': return 'bg-rose-500 hover:bg-rose-600';
      default: return 'bg-gray-500 hover:bg-gray-600';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif text-primary tracking-tight">Community Projects</h1>
          <p className="text-muted-foreground mt-1">Track ongoing improvements and maintenance in the highlands.</p>
        </div>
        <FolderKanban className="h-8 w-8 text-muted-foreground opacity-20" />
      </div>

      {projects?.length === 0 ? (
        <Card className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
          <FolderKanban className="h-12 w-12 mb-4 opacity-20" />
          <p>No active projects at this time.</p>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {projects?.map((project) => {
            const progressPercent = project.budget > 0 ? Math.min(100, Math.round((project.spent / project.budget) * 100)) : 0;
            
            return (
              <Card key={project.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <Badge className={`${getStatusColor(project.status)} text-white border-transparent capitalize`}>
                      {project.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <CardTitle className="text-2xl">{project.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Budget Spent</span>
                      <span className="font-medium">${project.spent.toLocaleString()} / ${project.budget.toLocaleString()}</span>
                    </div>
                    <Progress value={progressPercent} className="h-2" />
                  </div>
                  
                  <div className="mt-auto">
                    <h4 className="font-medium text-sm text-foreground/80 mb-3 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Recent Updates
                    </h4>
                    {project.updates && project.updates.length > 0 ? (
                      <div className="space-y-3">
                        {project.updates.map((update, idx) => (
                          <div key={idx} className="bg-muted/50 p-3 rounded-md text-sm">
                            <div className="font-medium text-xs text-muted-foreground mb-1">
                              {new Date(update.date).toLocaleDateString()}
                            </div>
                            <p>{update.text}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">No updates posted yet.</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
