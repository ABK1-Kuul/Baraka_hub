'use client';

import React, { useState, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type FieldType =
  | 'TEXT'
  | 'TEXTAREA'
  | 'NUMBER'
  | 'SELECT'
  | 'RADIO'
  | 'CHECKBOX'
  | 'FILE_UPLOAD'
  | 'IMAGE'
  | 'SIGNATURE'
  | 'DATE'
  | 'GPS'
  | 'REPEATABLE_SECTION';

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  order: number;
  validation?: {
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
    pattern?: string;
    email?: boolean;
    url?: boolean;
  };
  options?: Array<{ label: string; value: string }>;
  conditionalLogic?: {
    field: string;
    operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
    value: any;
  };
  metadata?: any;
}

export interface FormRendererProps {
  fields: FormField[];
  onSubmit: (data: Record<string, any>) => Promise<void> | void;
  defaultValues?: Record<string, any>;
  submitLabel?: string;
  isLoading?: boolean;
}

/**
 * Generate Zod schema from form fields
 */
function generateZodSchema(fields: FormField[]) {
  const schema: Record<string, any> = {};

  fields.forEach((field) => {
    let fieldSchema: z.ZodTypeAny;

    switch (field.type) {
      case 'TEXT':
      case 'TEXTAREA':
        fieldSchema = z.string();
        if (field.validation?.minLength) {
          fieldSchema = fieldSchema.min(field.validation.minLength);
        }
        if (field.validation?.maxLength) {
          fieldSchema = fieldSchema.max(field.validation.maxLength);
        }
        if (field.validation?.email) {
          fieldSchema = fieldSchema.email();
        }
        if (field.validation?.url) {
          fieldSchema = fieldSchema.url();
        }
        if (field.validation?.pattern) {
          fieldSchema = fieldSchema.regex(new RegExp(field.validation.pattern));
        }
        break;

      case 'NUMBER':
        fieldSchema = z.number();
        if (field.validation?.min !== undefined) {
          fieldSchema = (fieldSchema as z.ZodNumber).min(field.validation.min);
        }
        if (field.validation?.max !== undefined) {
          fieldSchema = (fieldSchema as z.ZodNumber).max(field.validation.max);
        }
        break;

      case 'DATE':
        fieldSchema = z.string().or(z.date());
        break;

      case 'SELECT':
      case 'RADIO':
        if (field.options && field.options.length > 0) {
          const values = field.options.map((opt) => opt.value);
          fieldSchema = z.enum(values as [string, ...string[]]);
        } else {
          fieldSchema = z.string();
        }
        break;

      case 'CHECKBOX':
        fieldSchema = z.array(z.string());
        break;

      case 'GPS':
        fieldSchema = z.object({
          latitude: z.number(),
          longitude: z.number(),
        });
        break;

      case 'FILE_UPLOAD':
      case 'IMAGE':
        fieldSchema = z.any(); // File handling
        break;

      case 'SIGNATURE':
        fieldSchema = z.string(); // Base64 signature
        break;

      default:
        fieldSchema = z.any();
    }

    if (!field.required) {
      fieldSchema = fieldSchema.optional();
    }

    schema[field.name] = fieldSchema;
  });

  return z.object(schema);
}

/**
 * Check if field should be visible based on conditional logic
 */
function shouldShowField(
  field: FormField,
  formValues: Record<string, any>,
): boolean {
  if (!field.conditionalLogic) {
    return true;
  }

  const { field: conditionField, operator, value } = field.conditionalLogic;
  const conditionValue = formValues[conditionField];

  switch (operator) {
    case 'equals':
      return conditionValue === value;
    case 'not_equals':
      return conditionValue !== value;
    case 'contains':
      return String(conditionValue || '').includes(String(value));
    case 'greater_than':
      return Number(conditionValue) > Number(value);
    case 'less_than':
      return Number(conditionValue) < Number(value);
    default:
      return true;
  }
}

/**
 * Form Renderer Component
 */
export function FormRenderer({
  fields,
  onSubmit,
  defaultValues = {},
  submitLabel = 'Submit',
  isLoading = false,
}: FormRendererProps) {
  // Sort fields by order
  const sortedFields = [...fields].sort((a, b) => a.order - b.order);

  // Generate schema
  const schema = generateZodSchema(sortedFields);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const formValues = watch();

  const onSubmitHandler = async (data: Record<string, any>) => {
    await onSubmit(data);
  };

  const renderField = (field: FormField) => {
    // Check conditional logic
    if (!shouldShowField(field, formValues)) {
      return null;
    }

    const error = errors[field.name];

    switch (field.type) {
      case 'TEXT':
        return (
          <div key={field.id} className="space-y-2">
            <Label htmlFor={field.name}>
              {field.label}
              {field.required && <span className="text-destructive"> *</span>}
            </Label>
            <Controller
              name={field.name}
              control={control}
              render={({ field: formField }) => (
                <Input
                  {...formField}
                  id={field.name}
                  placeholder={field.placeholder}
                  type="text"
                  className={error ? 'border-destructive' : ''}
                />
              )}
            />
            {error && (
              <p className="text-sm text-destructive">{error.message as string}</p>
            )}
          </div>
        );

      case 'TEXTAREA':
        return (
          <div key={field.id} className="space-y-2">
            <Label htmlFor={field.name}>
              {field.label}
              {field.required && <span className="text-destructive"> *</span>}
            </Label>
            <Controller
              name={field.name}
              control={control}
              render={({ field: formField }) => (
                <Textarea
                  {...formField}
                  id={field.name}
                  placeholder={field.placeholder}
                  rows={4}
                  className={error ? 'border-destructive' : ''}
                />
              )}
            />
            {error && (
              <p className="text-sm text-destructive">{error.message as string}</p>
            )}
          </div>
        );

      case 'NUMBER':
        return (
          <div key={field.id} className="space-y-2">
            <Label htmlFor={field.name}>
              {field.label}
              {field.required && <span className="text-destructive"> *</span>}
            </Label>
            <Controller
              name={field.name}
              control={control}
              render={({ field: formField }) => (
                <Input
                  {...formField}
                  id={field.name}
                  type="number"
                  placeholder={field.placeholder}
                  onChange={(e) => formField.onChange(Number(e.target.value))}
                  className={error ? 'border-destructive' : ''}
                />
              )}
            />
            {error && (
              <p className="text-sm text-destructive">{error.message as string}</p>
            )}
          </div>
        );

      case 'SELECT':
        return (
          <div key={field.id} className="space-y-2">
            <Label htmlFor={field.name}>
              {field.label}
              {field.required && <span className="text-destructive"> *</span>}
            </Label>
            <Controller
              name={field.name}
              control={control}
              render={({ field: formField }) => (
                <Select onValueChange={formField.onChange} value={formField.value}>
                  <SelectTrigger className={error ? 'border-destructive' : ''}>
                    <SelectValue placeholder={field.placeholder || 'Select an option'} />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options?.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {error && (
              <p className="text-sm text-destructive">{error.message as string}</p>
            )}
          </div>
        );

      case 'RADIO':
        return (
          <div key={field.id} className="space-y-2">
            <Label>
              {field.label}
              {field.required && <span className="text-destructive"> *</span>}
            </Label>
            <Controller
              name={field.name}
              control={control}
              render={({ field: formField }) => (
                <RadioGroup
                  onValueChange={formField.onChange}
                  value={formField.value}
                  className="flex flex-col space-y-1"
                >
                  {field.options?.map((option) => (
                    <div key={option.value} className="flex items-center space-x-2">
                      <RadioGroupItem value={option.value} id={`${field.name}-${option.value}`} />
                      <Label htmlFor={`${field.name}-${option.value}`} className="font-normal">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              )}
            />
            {error && (
              <p className="text-sm text-destructive">{error.message as string}</p>
            )}
          </div>
        );

      case 'CHECKBOX':
        return (
          <div key={field.id} className="space-y-2">
            <Label>
              {field.label}
              {field.required && <span className="text-destructive"> *</span>}
            </Label>
            <Controller
              name={field.name}
              control={control}
              render={({ field: formField }) => (
                <div className="flex flex-col space-y-2">
                  {field.options?.map((option) => (
                    <div key={option.value} className="flex items-center space-x-2">
                      <Checkbox
                        checked={formField.value?.includes(option.value)}
                        onCheckedChange={(checked) => {
                          const currentValue = formField.value || [];
                          if (checked) {
                            formField.onChange([...currentValue, option.value]);
                          } else {
                            formField.onChange(currentValue.filter((v: string) => v !== option.value));
                          }
                        }}
                      />
                      <Label className="font-normal">{option.label}</Label>
                    </div>
                  ))}
                </div>
              )}
            />
            {error && (
              <p className="text-sm text-destructive">{error.message as string}</p>
            )}
          </div>
        );

      case 'DATE':
        return (
          <div key={field.id} className="space-y-2">
            <Label htmlFor={field.name}>
              {field.label}
              {field.required && <span className="text-destructive"> *</span>}
            </Label>
            <Controller
              name={field.name}
              control={control}
              render={({ field: formField }) => (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !formField.value && 'text-muted-foreground',
                        error && 'border-destructive',
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formField.value ? (
                        format(new Date(formField.value), 'PPP')
                      ) : (
                        <span>{field.placeholder || 'Pick a date'}</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formField.value ? new Date(formField.value) : undefined}
                      onSelect={(date) => formField.onChange(date?.toISOString())}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              )}
            />
            {error && (
              <p className="text-sm text-destructive">{error.message as string}</p>
            )}
          </div>
        );

      case 'GPS':
        return (
          <div key={field.id} className="space-y-2">
            <Label>
              {field.label}
              {field.required && <span className="text-destructive"> *</span>}
            </Label>
            <Controller
              name={field.name}
              control={control}
              render={({ field: formField }) => (
                <div className="space-y-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      if (navigator.geolocation) {
                        navigator.geolocation.getCurrentPosition(
                          (position) => {
                            formField.onChange({
                              latitude: position.coords.latitude,
                              longitude: position.coords.longitude,
                            });
                          },
                          (error) => {
                            console.error('Geolocation error:', error);
                          },
                        );
                      }
                    }}
                  >
                    Get Current Location
                  </Button>
                  {formField.value && (
                    <div className="text-sm text-muted-foreground">
                      Lat: {formField.value.latitude}, Lng: {formField.value.longitude}
                    </div>
                  )}
                </div>
              )}
            />
            {error && (
              <p className="text-sm text-destructive">{error.message as string}</p>
            )}
          </div>
        );

      case 'FILE_UPLOAD':
      case 'IMAGE':
        return (
          <div key={field.id} className="space-y-2">
            <Label htmlFor={field.name}>
              {field.label}
              {field.required && <span className="text-destructive"> *</span>}
            </Label>
            <Controller
              name={field.name}
              control={control}
              render={({ field: formField }) => (
                <Input
                  type="file"
                  accept={field.type === 'IMAGE' ? 'image/*' : '*'}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      // Convert to base64 for storage
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        formField.onChange(reader.result);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className={error ? 'border-destructive' : ''}
                />
              )}
            />
            {error && (
              <p className="text-sm text-destructive">{error.message as string}</p>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmitHandler)} className="space-y-6">
      {sortedFields.map((field) => renderField(field))}
      
      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Submitting...' : submitLabel}
      </Button>
    </form>
  );
}

