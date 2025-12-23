'use client';

import React, {
    useState,
    useCallback,
    useRef,
    useEffect,
    useLayoutEffect,
} from 'react';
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

    const startXRef = useRef(0);
    const startWidthRef = useRef(0);
    const rafRef = useRef<number | null>(null);

    /* Keep width in sync if defaultWidth changes */
    useLayoutEffect(() => {
        setWidth(defaultWidth);
    }, [defaultWidth]);

    const clamp = useCallback(
        (value: number) => Math.max(minWidth, Math.min(maxWidth, value)),
        [minWidth, maxWidth]
    );

    const updateWidth = useCallback(
        (clientX: number) => {
            const delta = clientX - startXRef.current;
            const next =
                side === 'left'
                    ? startWidthRef.current + delta
                    : startWidthRef.current - delta;

            const clamped = clamp(next);
            setWidth(clamped);
            onResize?.(clamped);
        },
        [side, clamp, onResize]
    );

    const onPointerDown = useCallback(
        (e: React.PointerEvent) => {
            e.preventDefault();
            (e.target as HTMLElement).setPointerCapture(e.pointerId);

            startXRef.current = e.clientX;
            startWidthRef.current = width;
            setIsResizing(true);
        },
        [width]
    );

    const onPointerMove = useCallback(
        (e: PointerEvent) => {
            if (!isResizing) return;

            if (rafRef.current) return;

            rafRef.current = requestAnimationFrame(() => {
                updateWidth(e.clientX);
                rafRef.current = null;
            });
        },
        [isResizing, updateWidth]
    );

    const stopResizing = useCallback(() => {
        setIsResizing(false);
    }, []);

    /* Global pointer listeners */
    useEffect(() => {
        if (!isResizing) return;

        document.addEventListener('pointermove', onPointerMove);
        document.addEventListener('pointerup', stopResizing);
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';

        return () => {
            document.removeEventListener('pointermove', onPointerMove);
            document.removeEventListener('pointerup', stopResizing);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
    }, [isResizing, onPointerMove, stopResizing]);

    /* Keyboard accessibility */
    const onKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            const step = 10;
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                const dir =
                    (e.key === 'ArrowRight' ? 1 : -1) * (side === 'left' ? 1 : -1);
                const next = clamp(width + dir * step);
                setWidth(next);
                onResize?.(next);
            }
        },
        [width, side, clamp, onResize]
    );

    return (
        <div
            className={cn(
                'relative flex-shrink-0 overflow-hidden',
                className
            )}
            style={{ width }}
        >
            <div className="h-full overflow-y-auto overflow-x-hidden">
                {children}
            </div>

            {/* Resize Handle */}
            <div
                role="separator"
                aria-orientation="vertical"
                tabIndex={0}
                onPointerDown={onPointerDown}
                onKeyDown={onKeyDown}
                className={cn(
                    'absolute top-0 bottom-0 w-3 z-20 cursor-col-resize group',
                    'hover:bg-amber-300/30 transition-colors',
                    isResizing && 'bg-amber-400/50',
                    side === 'left' ? '-right-1.5' : '-left-1.5'
                )}
            >
                <div
                    className={cn(
                        'absolute top-1/2 -translate-y-1/2 w-1 h-12 rounded-full',
                        'bg-amber-400 opacity-0 group-hover:opacity-100 transition-opacity',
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
        <div className={cn('w-full overflow-x-auto isolate', className)}>
            <div className="flex min-w-full w-fit gap-4">
                <ResizablePanel
                    defaultWidth={leftDefaultWidth}
                    minWidth={leftMinWidth}
                    maxWidth={leftMaxWidth}
                    side="left"
                >
                    {leftPanel}
                </ResizablePanel>

                <div className="flex-1 min-w-[350px] overflow-hidden">
                    {centerPanel}
                </div>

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
