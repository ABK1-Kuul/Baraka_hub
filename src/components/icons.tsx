import type { SVGProps } from "react";

export const StarAndCrescent = (props: SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.24 14.71c-3.37.94-6.42-1.2-7.07-4.42-.32-1.57.1-3.11 1.06-4.38.6-.8 1.4-1.42 2.33-1.82.2-.09.43.04.49.26.06.22-.07.45-.29.52-1.6.7-2.81 2.27-3.08 4.02-.75 4.01 3.51 6.84 7.21 4.64.2-.12.44.02.48.24.04.23-.13.43-.33.44z" />
        <path d="M16.5 8.5l-1 2.7-2.7 1 2.7 1 1 2.7 1-2.7 2.7-1-2.7-1-1-2.7z" />
    </svg>
);

export const Menu = (props: SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <line x1="3" y1="12" x2="21" y2="12" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
);

export const Globe = (props: SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
);
