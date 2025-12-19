'use client';

import React from 'react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Option } from './types';

interface OptionPreviewProps {
    fieldType: 'SELECT' | 'RADIO' | 'CHECKBOX';
    options: Option[];
}

export function OptionPreview({ fieldType, options }: OptionPreviewProps) {
    if (options.length === 0) {
        return (
            <div className="rounded-lg border border-amber-100 bg-amber-50/30 p-6 text-center">
                <p className="text-sm text-muted-foreground">Add options to see preview</p>
            </div>
        );
    }

    // Filter out options with empty values for Select (Radix UI requirement)
    const validOptions = options.filter(opt => opt.value && opt.value.trim() !== '');
    const defaultValue = validOptions.find(opt => opt.isDefault)?.value;
    const defaultValues = validOptions.filter(opt => opt.isDefault).map(opt => opt.value);

    return (
        <div className="space-y-2">
            <Label className="text-sm font-semibold text-amber-900">Preview</Label>
            <div className="rounded-lg border border-amber-100 bg-white p-4">
                {fieldType === 'SELECT' && (
                    <>
                        {validOptions.length === 0 ? (
                            <p className="text-sm text-muted-foreground italic">Add valid option values to see preview</p>
                        ) : (
                            <Select defaultValue={defaultValue}>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select an option" />
                                </SelectTrigger>
                                <SelectContent>
                                    {validOptions.map((option) => (
                                        <SelectItem key={option.id} value={option.value}>
                                            {option.label || <span className="text-muted-foreground italic">Unlabeled</span>}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    </>
                )}

                {fieldType === 'RADIO' && (
                    <RadioGroup defaultValue={defaultValue} className="space-y-2">
                        {validOptions.map((option) => (
                            <div key={option.id} className="flex items-center space-x-2">
                                <RadioGroupItem value={option.value || `option-${option.id}`} id={`preview-${option.id}`} />
                                <Label htmlFor={`preview-${option.id}`} className="font-normal cursor-pointer">
                                    {option.label || <span className="text-muted-foreground italic">Unlabeled</span>}
                                </Label>
                            </div>
                        ))}
                    </RadioGroup>
                )}

                {fieldType === 'CHECKBOX' && (
                    <div className="space-y-2">
                        {validOptions.map((option) => (
                            <div key={option.id} className="flex items-center space-x-2">
                                <Checkbox
                                    id={`preview-${option.id}`}
                                    defaultChecked={option.isDefault}
                                />
                                <Label htmlFor={`preview-${option.id}`} className="font-normal cursor-pointer">
                                    {option.label || <span className="text-muted-foreground italic">Unlabeled</span>}
                                </Label>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
