'use client';

import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Info } from 'lucide-react';
import { BulkImportModalProps } from './types';
import { parseBulkOptions } from './utils';

export function BulkImportModal({ open, onClose, onImport }: BulkImportModalProps) {
    const [text, setText] = useState('');
    const [advanced, setAdvanced] = useState(false);

    const handleImport = () => {
        if (!text.trim()) return;

        const options = parseBulkOptions(text, advanced);
        onImport(options);
        setText('');
        setAdvanced(false);
        onClose();
    };

    const lineCount = text.split('\n').filter(line => line.trim()).length;

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Bulk Add Options</DialogTitle>
                    <DialogDescription>
                        Paste your options below, one per line. This is faster for adding many options at once.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="bulk-options">Options</Label>
                        <Textarea
                            id="bulk-options"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder={
                                advanced
                                    ? 'Strongly Agree | strongly_agree\nAgree | agree\nNeutral | neutral\nDisagree | disagree\nStrongly Disagree | strongly_disagree'
                                    : 'Strongly Agree\nAgree\nNeutral\nDisagree\nStrongly Disagree'
                            }
                            rows={10}
                            className="font-mono text-sm"
                        />
                        {lineCount > 0 && (
                            <p className="text-sm text-muted-foreground">
                                {lineCount} option{lineCount === 1 ? '' : 's'} will be added
                            </p>
                        )}
                    </div>

                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="advanced-mode"
                            checked={advanced}
                            onCheckedChange={(checked) => setAdvanced(checked === true)}
                        />
                        <Label htmlFor="advanced-mode" className="font-normal">
                            Advanced: Include custom values
                        </Label>
                    </div>

                    {advanced ? (
                        <Alert>
                            <Info className="h-4 w-4" />
                            <AlertDescription>
                                Format: <code className="text-xs">Label | value</code>
                                <br />
                                Example: <code className="text-xs">Very Satisfied | very_satisfied</code>
                            </AlertDescription>
                        </Alert>
                    ) : (
                        <Alert>
                            <Info className="h-4 w-4" />
                            <AlertDescription>
                                Values will be auto-generated from labels (e.g., "Very Satisfied" → "very_satisfied")
                            </AlertDescription>
                        </Alert>
                    )}

                    {lineCount > 50 && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                Adding more than 50 options at once may affect performance. Consider breaking into smaller
                                groups.
                            </AlertDescription>
                        </Alert>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleImport}
                        disabled={lineCount === 0}
                        className="bg-amber-600 hover:bg-amber-700"
                    >
                        Add {lineCount} Option{lineCount === 1 ? '' : 's'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
