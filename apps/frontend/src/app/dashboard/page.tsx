'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { formsApi, type FormAssignment } from '@/lib/forms-api';
import { AssignmentCard } from './assignment-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, CheckCircle2, ClipboardList, History } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function DashboardPage() {
    const { toast } = useToast();
    const router = useRouter();
    const { isAuthenticated, isLoading: authLoading } = useAuth();
    const [activeAssignments, setActiveAssignments] = useState<FormAssignment[]>([]);
    const [historyAssignments, setHistoryAssignments] = useState<FormAssignment[]>([]);
    const [dataLoading, setDataLoading] = useState(true);

    useEffect(() => {
        if (authLoading) return;
        if (!isAuthenticated) {
            router.push('/login');
            return;
        }

        const fetchAssignments = async () => {
            try {
                setDataLoading(true);
                // Fetch active
                const { data: active } = await formsApi.getAssigned(false);
                // Fetch history (completed)
                const { data: history } = await formsApi.getAssigned(true);

                // Handle API potentially returning { data: [...] } or just [...]
                setActiveAssignments(Array.isArray(active) ? active : (active as any).data || []);
                setHistoryAssignments(Array.isArray(history) ? history : (history as any).data || []);
            } catch (error) {
                console.error('Values fetch failed', error);
                toast({
                    variant: 'destructive',
                    title: 'Connection Issue',
                    description: 'Could not load your assignments. Please refresh.',
                });
            } finally {
                setDataLoading(false);
            }
        };

        fetchAssignments();
    }, [isAuthenticated, authLoading, router, toast]);

    const loading = authLoading || dataLoading;

    const EmptyState = ({ type }: { type: 'active' | 'history' }) => (
        <div className="flex flex-col items-center justify-center py-16 text-center animate-in fade-in duration-500">
            <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-full mb-4">
                {type === 'active' ? (
                    <CheckCircle2 className="w-12 h-12 text-amber-600/40" />
                ) : (
                    <History className="w-12 h-12 text-muted-foreground/40" />
                )}
            </div>
            <h3 className="text-xl font-semibold text-foreground/80">
                {type === 'active' ? "You're all caught up!" : "No history yet"}
            </h3>
            <p className="text-muted-foreground mt-2 max-w-sm">
                {type === 'active'
                    ? "No pending forms assigned to you at the moment."
                    : "Completed assignments will appear here for your reference."}
            </p>
        </div>
    );

    return (
        <div className="container mx-auto px-4 py-8 md:py-12 max-w-7xl">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-700 to-amber-500">
                        Collector Dashboard
                    </h1>
                    <p className="text-muted-foreground mt-1">Manage your data collection tasks and history</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-100 dark:border-amber-900/50">
                    <ClipboardList className="w-5 h-5 text-amber-600" />
                    <span className="font-medium text-amber-900 dark:text-amber-100">
                        {activeAssignments.length} Pending Actions
                    </span>
                </div>
            </div>

            <Tabs defaultValue="active" className="space-y-6">
                <TabsList className="bg-muted/50 p-1 w-full md:w-auto grid grid-cols-2 md:inline-flex">
                    <TabsTrigger value="active" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">
                        Active Tasks
                    </TabsTrigger>
                    <TabsTrigger value="history" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">
                        History
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="active" className="space-y-6 focus-visible:outline-none">
                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="space-y-4">
                                    <Skeleton className="h-[200px] w-full rounded-xl" />
                                </div>
                            ))}
                        </div>
                    ) : activeAssignments.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {activeAssignments.map((assignment) => (
                                <AssignmentCard key={assignment.id} assignment={assignment} />
                            ))}
                        </div>
                    ) : (
                        <EmptyState type="active" />
                    )}
                </TabsContent>

                <TabsContent value="history" className="space-y-6 focus-visible:outline-none">
                    {loading ? (
                        <div className="space-y-4">
                            <Skeleton className="h-24 w-full" />
                            <Skeleton className="h-24 w-full" />
                        </div>
                    ) : historyAssignments.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {historyAssignments.map((assignment) => (
                                <AssignmentCard key={assignment.id} assignment={assignment} isHistory />
                            ))}
                        </div>
                    ) : (
                        <EmptyState type="history" />
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}
