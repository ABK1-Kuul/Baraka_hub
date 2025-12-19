'use client';

import React, { useState, useEffect } from 'react';
import { PlusCircle, MoreVertical, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { OptionBuilderProps, Option } from './types';
import { OptionRow } from './option-row';
import { OptionPreview } from './option-preview';
import { BulkImportModal } from './bulk-import-modal';
import { createOption, validateOptions } from './utils';
import { useToast } from '@/hooks/use-toast';

import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';

export function OptionBuilder({
    fieldType,
    options,
    onChange,
    maxOptions = 50,
    minOptions = 1,
    className,
}: OptionBuilderProps) {
    const [bulkModalOpen, setBulkModalOpen] = useState(false);
    const { toast } = useToast();

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    // Validate options
    const validation = validateOptions(options);

    const handleAddOption = () => {
        if (options.length >= maxOptions) {
            toast({
                variant: 'destructive',
                title: 'Maximum options reached',
                description: `You can add up to ${maxOptions} options.`,
            });
            return;
        }

        const newOption = createOption();
        onChange([...options, newOption]);
    };

    const handleUpdateOption = (id: string, updates: Partial<Option>) => {
        onChange(
            options.map((opt) =>
                opt.id === id ? { ...opt, ...updates } : opt
            )
        );
    };

    const handleDeleteOption = (id: string) => {
        if (options.length <= minOptions) {
            toast({
                variant: 'destructive',
                title: 'Cannot delete',
                description: `At least ${minOptions} option${minOptions === 1 ? '' : 's'} required.`,
            });
            return;
        }

        onChange(options.filter((opt) => opt.id !== id));
    };

    const handleSetDefault = (id: string) => {
        if (fieldType === 'CHECKBOX') {
            // Toggle for checkboxes (multiple defaults allowed)
            onChange(
                options.map((opt) =>
                    opt.id === id ? { ...opt, isDefault: !opt.isDefault } : opt
                )
            );
        } else {
            // Single selection for radio/select
            onChange(
                options.map((opt) => ({
                    ...opt,
                    isDefault: opt.id === id,
                }))
            );
        }
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = options.findIndex((opt) => opt.id === active.id);
            const newIndex = options.findIndex((opt) => opt.id === over.id);

            onChange(arrayMove(options, oldIndex, newIndex));
        }
    };

    const handleBulkImport = (newOptions: Option[]) => {
        const totalOptions = options.length + newOptions.length;

        if (totalOptions > maxOptions) {
            toast({
                variant: 'destructive',
                title: 'Too many options',
                description: `Adding ${newOptions.length} options would exceed the limit of ${maxOptions}.`,
            });
            return;
        }

        onChange([...options, ...newOptions]);
        toast({
            title: 'Options added',
            description: `Added ${newOptions.length} option${newOptions.length === 1 ? '' : 's'}.`,
        });
    };

    const handleClearAll = () => {
        if (confirm(`Are you sure you want to delete all ${options.length} options?`)) {
            onChange([]);
        }
    };

    return (
        <div className={cn('space-y-4', className)}>
            {/* Header */}
            <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-amber-900">
                    Options ({options.length})
                </span>
                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleAddOption}
                        disabled={options.length >= maxOptions}
                    >
                        <PlusCircle className="mr-1 h-4 w-4" />
                        Add Option
                    </Button>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button type="button" variant="outline" size="sm">
                                <MoreVertical className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setBulkModalOpen(true)}>
                                Bulk Add
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={handleClearAll}
                                disabled={options.length === 0}
                                className="text-red-600"
                            >
                                Clear All
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Validation Errors */}
            {validation.errors.length > 0 && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        <ul className="list-disc list-inside space-y-1">
                            {validation.errors.map((error, i) => (
                                <li key={i} className="text-sm">{error}</li>
                            ))}
                        </ul>
                    </AlertDescription>
                </Alert>
            )}

            {/* Validation Warnings */}
            {validation.warnings.length > 0 && (
                <Alert variant="default" className="border-amber-200 bg-amber-50">
                    <AlertCircle className="h-4 w-4 text-amber-600" />
                    <AlertDescription>
                        <ul className="list-disc list-inside space-y-1 text-amber-900">
                            {validation.warnings.map((warning, i) => (
                                <li key={i} className="text-sm">{warning}</li>
                            ))}
                        </ul>
                    </AlertDescription>
                </Alert>
            )}

            {/* Options List */}
            {options.length === 0 ? (
                <div className="rounded-lg border-2 border-dashed border-amber-200 bg-amber-50/30 p-8 text-center">
                    <p className="text-sm text-muted-foreground mb-3">No options yet</p>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleAddOption}
                        className="border-amber-300"
                    >
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add First Option
                    </Button>
                </div>
            ) : (
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext
                        items={options.map((o) => o.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        <div className="space-y-2">
                            {options.map((option, index) => (
                                <OptionRow
                                    key={option.id}
                                    option={option}
                                    index={index}
                                    fieldType={fieldType}
                                    onUpdate={handleUpdateOption}
                                    onDelete={handleDeleteOption}
                                    onSetDefault={handleSetDefault}
                                />
                            ))}
                        </div>
                    </SortableContext>
                </DndContext>
            )}

            {/* Add Another Link */}
            {options.length > 0 && options.length < maxOptions && (
                <button
                    type="button"
                    onClick={handleAddOption}
                    className="text-sm text-amber-600 hover:text-amber-700 hover:underline"
                >
                    + Add another option
                </button>
            )}

            {/* Preview */}
            {options.length > 0 && (
                <div className="pt-4 border-t border-amber-100">
                    <OptionPreview fieldType={fieldType} options={options} />
                </div>
            )}

            {/* Bulk Import Modal */}
            <BulkImportModal
                open={bulkModalOpen}
                onClose={() => setBulkModalOpen(false)}
                onImport={handleBulkImport}
            />
        </div>
    );
}
