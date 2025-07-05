import type { SVGProps } from "react";

export const StarAndCrescent = (props: SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path d="M21.1,12.5c0,4.7-3.8,8.5-8.5,8.5S4.1,17.2,4.1,12.5S7.9,4,12.6,4C14.8,4,16.8,4.9,18.2,6.4C15.1,7.1,13,9.6,13,12.5s2.1,5.4,5.2,6.1C17.6,17.8,17,16.2,17,14.5c0-1.6,0.2-3.1,0.7-4.5l1.4-2.5l2.5,1.4C21.4,9.9,21.1,11.2,21.1,12.5z"/>
        <path d="M18.5,2.5l-1.1,2.3l-2.3,1.1l2.3,1.1l1.1,2.3l1.1-2.3l2.3-1.1l-2.3-1.1L18.5,2.5z"/>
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