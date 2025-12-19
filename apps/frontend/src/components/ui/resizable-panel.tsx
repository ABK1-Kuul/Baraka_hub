'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface ResizablePanelProps {
    children: React.ReactNode;
    defaultWidth: number;
    minWidth?: number;
    maxWidth?: number;
    side: 'left' | 'right';
    className?: string;
    onResize?: (width: number) => void;
}

export function ResizablePanel({
    children,
    defaultWidth,
    minWidth = 150,
    maxWidth = 500,
    side,
    className,
    onResize,
}: ResizablePanelProps) {
    const [width, setWidth] = useState(defaultWidth);
    const [isResizing, setIsResizing] = useState(false);
    const panelRef = useRef<HTMLDivElement>(null);
    const startXRef = useRef<number>(0);
    const startWidthRef = useRef<number>(0);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        startXRef.current = e.clientX;
        startWidthRef.current = width;
        setIsResizing(true);
    }, [width]);

    const handleMouseMove = useCallback(
        (e: MouseEvent) => {
            if (!isResizing) return;
            e.preventDefault();

            const deltaX = e.clientX - startXRef.current;
            let newWidth: number;

            if (side === 'left') {
                newWidth = startWidthRef.current + deltaX;
            } else {
                newWidth = startWidthRef.current - deltaX;
            }

            newWidth = Math.max(minWidth, Math.min(maxWidth, newWidth));
            setWidth(newWidth);
            onResize?.(newWidth);
        },
        [isResizing, minWidth, maxWidth, side, onResize]
    );

    const handleMouseUp = useCallback(() => {
        setIsResizing(false);
    }, []);

    useEffect(() => {
        if (isResizing) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
        }

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
    }, [isResizing, handleMouseMove, handleMouseUp]);

    return (
        <div
            ref={panelRef}
            className={cn('relative flex-shrink-0 overflow-hidden', className)}
            style={{ width: `${width}px` }}
        >
            <div className="h-full overflow-y-auto overflow-x-hidden">
                {children}
            </div>

            {/* Resize Handle */}
            <div
                onMouseDown={handleMouseDown}
                onDragStart={(e) => e.preventDefault()}
                draggable={false}
                className={cn(
                    'absolute top-0 bottom-0 w-3 cursor-col-resize group z-20',
                    'hover:bg-amber-300/30 transition-colors',
                    isResizing && 'bg-amber-400/50',
                    side === 'left' ? '-right-1.5' : '-left-1.5'
                )}
            >
                <div
                    className={cn(
                        'absolute top-1/2 -translate-y-1/2 w-1 h-12 rounded-full bg-amber-400',
                        'opacity-0 group-hover:opacity-100 transition-opacity',
                        isResizing && 'opacity-100 bg-amber-600',
                        side === 'left' ? 'right-1' : 'left-1'
                    )}
                />
            </div>
        </div>
    );
}

interface ResizableContainerProps {
    leftPanel: React.ReactNode;
    centerPanel: React.ReactNode;
    rightPanel: React.ReactNode;
    leftDefaultWidth?: number;
    rightDefaultWidth?: number;
    leftMinWidth?: number;
    leftMaxWidth?: number;
    rightMinWidth?: number;
    rightMaxWidth?: number;
    className?: string;
}

export function ResizableContainer({
    leftPanel,
    centerPanel,
    rightPanel,
    leftDefaultWidth = 220,
    rightDefaultWidth = 300,
    leftMinWidth = 150,
    leftMaxWidth = 350,
    rightMinWidth = 200,
    rightMaxWidth = 450,
    className,
}: ResizableContainerProps) {
    return (
        <div className={cn('w-full overflow-x-auto pb-2 isolate', className)}>
            <div className="flex gap-4 min-w-full w-fit">
                <ResizablePanel
                    defaultWidth={leftDefaultWidth}
                    minWidth={leftMinWidth}
                    maxWidth={leftMaxWidth}
                    side="left"
                >
                    {leftPanel}
                </ResizablePanel>

                <div className="flex-1 min-w-[350px] overflow-hidden">{centerPanel}</div>

                <ResizablePanel
                    defaultWidth={rightDefaultWidth}
                    minWidth={rightMinWidth}
                    maxWidth={rightMaxWidth}
                    side="right"
                >
                    {rightPanel}
                </ResizablePanel>
            </div>
        </div>
    );
}
