'use client';

import React, { useState } from 'react';
import { GripVertical, X, Star, PenLine } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { OptionRowProps } from './types';
import { generateValue, generateLabel } from './utils';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export function OptionRow({
    option,
    index,
    fieldType,
    onUpdate,
    onDelete,
    onSetDefault,
    isDragging = false,
}: OptionRowProps) {
    const [isEditingLabel, setIsEditingLabel] = useState(false);

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging: isSortableDragging,
    } = useSortable({ id: option.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    const handleLabelChange = (newLabel: string) => {
        const updates: Partial<typeof option> = {
            label: newLabel,
            isManualLabel: true
        };

        // Auto-generate value if not manually set
        if (!option.isManualValue) {
            updates.value = generateValue(newLabel);
        }

        onUpdate(option.id, updates);
    };

    const handleValueChange = (newValue: string) => {
        const updates: Partial<typeof option> = {
            value: newValue,
            isManualValue: true
        };

        // Auto-generate label if not manually set
        if (!option.isManualLabel) {
            updates.label = generateLabel(newValue);
        }

        onUpdate(option.id, updates);
    };

    const handleSetDefault = () => {
        onSetDefault(option.id);
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={cn(
                'group flex items-center gap-3 rounded-lg border border-amber-100 bg-white px-3 py-2 transition-all',
                'hover:border-amber-400 hover:bg-amber-50/50',
                isSortableDragging && 'opacity-50 shadow-lg',
                isDragging && 'shadow-xl'
            )}
        >
            {/* Drag Handle */}
            <div
                {...attributes}
                {...listeners}
                className="cursor-grab active:cursor-grabbing opacity-40 group-hover:opacity-100 transition-opacity"
            >
                <GripVertical className="h-4 w-4 text-amber-600" />
            </div>

            {/* Index */}
            <span className="min-w-[20px] text-sm font-medium text-amber-900">
                {index + 1}
            </span>

            {/* Value Input (Primary) */}
            <div className="flex-[2]">
                <Input
                    value={option.value}
                    onChange={(e) => handleValueChange(e.target.value)}
                    placeholder="Enter option value..."
                    className={cn(
                        'border-amber-100 focus:border-amber-400 focus:ring-amber-200',
                        option.isManualValue && 'font-medium'
                    )}
                />
            </div>

            {/* Label Display / Input */}
            <div className="flex-1 flex items-center gap-2 min-w-0">
                {isEditingLabel ? (
                    <div className="flex items-center gap-1 w-full">
                        <Input
                            autoFocus
                            value={option.label}
                            onChange={(e) => handleLabelChange(e.target.value)}
                            placeholder="Label"
                            className="h-9 text-sm border-amber-200 bg-amber-50/50"
                            onBlur={() => !option.isManualLabel && setIsEditingLabel(false)}
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 hover:bg-amber-100 shrink-0"
                            onClick={() => setIsEditingLabel(false)}
                        >
                            <X className="h-3 w-3 text-amber-600" />
                        </Button>
                    </div>
                ) : (
                    <div
                        className="flex items-center gap-2 px-3 py-2 w-full rounded-md border border-transparent hover:border-amber-100 hover:bg-amber-50/50 cursor-pointer group/label transition-all"
                        onClick={() => setIsEditingLabel(true)}
                        title="Click to edit public label"
                    >
                        <span className={cn("text-sm truncate select-none", !option.label && "text-muted-foreground italic")}>
                            {option.label || "No label"}
                        </span>
                        <PenLine className="h-3 w-3 text-amber-400 opacity-0 group-hover/label:opacity-100 transition-opacity" />
                    </div>
                )}
            </div>

            {/* Default Star */}
            <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleSetDefault}
                className="h-8 w-8"
                title={
                    fieldType === 'CHECKBOX'
                        ? option.isDefault
                            ? 'Default selected'
                            : 'Set as default selected'
                        : option.isDefault
                            ? 'Default option'
                            : 'Set as default'
                }
            >
                <Star
                    className={cn(
                        'h-4 w-4 transition-all',
                        option.isDefault
                            ? 'fill-amber-500 text-amber-500'
                            : 'text-gray-400 hover:text-amber-500'
                    )}
                />
            </Button>

            {/* Delete Button */}
            <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onDelete(option.id)}
                className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                title="Delete option"
            >
                <X className="h-4 w-4" />
            </Button>
        </div>
    );
}
