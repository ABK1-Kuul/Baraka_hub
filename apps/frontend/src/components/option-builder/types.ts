export interface Option {
    id: string;
    label: string;
    value: string;
    isDefault?: boolean;
    isManualValue?: boolean; // User manually set the value (disables auto-generation)
    isManualLabel?: boolean; // User manually set the label (disables auto-generation)
}

export interface OptionBuilderProps {
    fieldType: 'SELECT' | 'RADIO' | 'CHECKBOX';
    options: Option[];
    onChange: (options: Option[]) => void;
    maxOptions?: number;
    minOptions?: number;
    className?: string;
}

export interface OptionRowProps {
    option: Option;
    index: number;
    fieldType: 'SELECT' | 'RADIO' | 'CHECKBOX';
    onUpdate: (id: string, updates: Partial<Option>) => void;
    onDelete: (id: string) => void;
    onSetDefault: (id: string) => void;
    isDragging?: boolean;
}

export interface BulkImportModalProps {
    open: boolean;
    onClose: () => void;
    onImport: (options: Option[]) => void;
}
