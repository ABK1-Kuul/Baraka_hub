import { Option } from './types';
import { nanoid } from 'nanoid';

/**
 * Generate a clean value from a label
 * "Very Satisfied" → "very_satisfied"
 */
export function generateValue(label: string): string {
    return label
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '') // Remove special chars
        .trim()
        .replace(/\s+/g, '_'); // Replace spaces with underscores
}

/**
 * Generate a user-facing label from a value
 * "first_name" → "First Name"
 * "option_1" → "Option 1"
 */
export function generateLabel(value: string): string {
    if (!value) return '';

    // Handle specific common cases? 
    // Just general formatter:
    return value
        .replace(/[_-]/g, ' ') // Replace separators with spaces
        .replace(/([a-z])([A-Z])/g, '$1 $2') // Split camelCase
        .replace(/\s+/g, ' ') // Normalize spaces
        .trim()
        .split(' ')
        .map(word => {
            // Keep numbers as is
            if (/^\d+$/.test(word)) return word;

            // If word is all uppercase (Acronym?), keep it
            if (/^[A-Z0-9]+$/.test(word)) return word;

            // Otherwise Title Case it
            // first_name -> First Name
            // Key -> Key
            // v2 -> V2
            return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
        })
        .join(' ');
}

/**
 * Create a new option with auto-generated value
 */
export function createOption(label: string = '', value?: string): Option {
    return {
        id: nanoid(),
        label,
        value: value ?? (label ? generateValue(label) : ''),
        isDefault: false,
        isManualValue: !!value,
    };
}

/**
 * Parse bulk text into options
 * Supports:
 * - Simple: "Option 1\nOption 2"
 * - Advanced: "Option 1 | value_1\nOption 2 | value_2"
 */
export function parseBulkOptions(text: string, advanced: boolean = false): Option[] {
    return text
        .split('\n')
        .map(line => line.trim())
        .filter(Boolean)
        .map(line => {
            if (advanced && line.includes('|')) {
                const [label, value] = line.split('|').map(s => s.trim());
                return createOption(label, value);
            }
            const label = line.trim();
            return createOption(label);
        });
}

/**
 * Check for duplicate labels
 */
export function findDuplicateLabels(options: Option[]): string[] {
    const labelCounts = options.reduce((acc, opt) => {
        const lower = opt.label.toLowerCase().trim();
        if (!lower) return acc;
        acc[lower] = (acc[lower] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return Object.keys(labelCounts).filter(label => labelCounts[label] > 1);
}

/**
 * Check for duplicate values
 */
export function findDuplicateValues(options: Option[]): string[] {
    const valueCounts = options.reduce((acc, opt) => {
        const value = opt.value.trim();
        if (!value) return acc;
        acc[value] = (acc[value] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return Object.keys(valueCounts).filter(value => valueCounts[value] > 1);
}

/**
 * Check for empty labels
 */
export function findEmptyLabels(options: Option[]): number[] {
    return options
        .map((opt, index) => (opt.label.trim() === '' ? index : -1))
        .filter(index => index !== -1);
}

/**
 * Validate options array
 */
export function validateOptions(options: Option[]): {
    isValid: boolean;
    errors: string[];
    warnings: string[];
} {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check minimum options
    if (options.length === 0) {
        errors.push('At least one option is required');
    }

    // Check for empty labels
    const emptyLabels = findEmptyLabels(options);
    if (emptyLabels.length > 0) {
        emptyLabels.forEach(index => {
            warnings.push(`Option #${index + 1} has no label`);
        });
    }

    // Check for duplicate values (error)
    const duplicateValues = findDuplicateValues(options);
    if (duplicateValues.length > 0) {
        duplicateValues.forEach(value => {
            errors.push(`Duplicate value: "${value}"`);
        });
    }

    // Check for duplicate labels (warning)
    const duplicateLabels = findDuplicateLabels(options);
    if (duplicateLabels.length > 0) {
        duplicateLabels.forEach(label => {
            warnings.push(`Duplicate label: "${label}"`);
        });
    }

    return {
        isValid: errors.length === 0,
        errors,
        warnings,
    };
}
