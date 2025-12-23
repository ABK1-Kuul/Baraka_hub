'use client';

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, MapPin, ArrowRight, Clock } from 'lucide-react';
import type { FormAssignment } from '@/lib/forms-api';
import Link from 'next/link';

interface AssignmentCardProps {
    assignment: FormAssignment;
    isHistory?: boolean;
}

export function AssignmentCard({ assignment, isHistory }: AssignmentCardProps) {
    // Safe access to nested properties
    const formTitle = (assignment as any).form?.title || 'Untitled Form';
    const mosqueName = assignment.mosque?.name;
    const regionName = (assignment as any).region?.name; // Assuming region might be populated similarly
    const dueDate = assignment.dueDate ? new Date(assignment.dueDate) : null;
    const isOverdue = dueDate && new Date() > dueDate && !isHistory;

    return (
        <Card className={`group relative overflow-hidden transition-all duration-300 hover:shadow-md border-muted/60 hover:border-amber-200 ${isHistory ? 'opacity-80' : ''}`}>
            {/* Decorative accent */}
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-amber-400 to-amber-600 opacity-0 transition-opacity group-hover:opacity-100" />

            <CardHeader className="pb-3">
                <div className="flex justify-between items-start gap-2">
                    <Badge variant={isHistory ? "secondary" : "outline"} className="mb-2 w-fit">
                        {isHistory ? 'Completed' : 'Active Task'}
                    </Badge>
                    {isOverdue && (
                        <Badge variant="destructive" className="mb-2">Overdue</Badge>
                    )}
                </div>
                <CardTitle className="text-xl font-bold text-foreground/90 group-hover:text-amber-700 transition-colors line-clamp-2">
                    {formTitle}
                </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 pb-3">
                {mosqueName && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4 text-amber-600/70" />
                        <span>{mosqueName}</span>
                    </div>
                )}

                {dueDate && (
                    <div className={`flex items-center gap-2 text-sm ${isOverdue ? 'text-red-500 font-medium' : 'text-muted-foreground'}`}>
                        <Clock className="w-4 h-4 opacity-70" />
                        <span>Due {dueDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                )}

                <div className="text-xs text-muted-foreground/60 pt-2">
                    Assigned on {new Date(assignment.createdAt).toLocaleDateString()}
                </div>
            </CardContent>

            <CardFooter className="pt-2">
                {isHistory ? (
                    <Button variant="ghost" size="sm" className="w-full justify-between hover:text-amber-700" asChild>
                        <Link href={`/forms/${assignment.id}/submissions`}>
                            View Submissions <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                ) : (
                    <Button className="w-full justify-between bg-amber-600 hover:bg-amber-700 text-white shadow-sm hover:shadow group-hover:translate-x-1 transition-all duration-300 transform-gpu" asChild>
                        <Link href={`/forms/fill/${assignment.id}`}>
                            Start Collection <ArrowRight className="w-4 h-4 ml-2 animate-pulse" />
                        </Link>
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
}
