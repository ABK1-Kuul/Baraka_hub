import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  const result = twMerge(clsx(inputs))
  // Ensure we always return a string, never undefined or null
  return typeof result === 'string' ? result : ''
}

