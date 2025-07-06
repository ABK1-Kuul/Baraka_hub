import type { SVGProps } from "react";

export const StarAndCrescent = (props: SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path d="M21.1,12.5c0,4.7-3.8,8.5-8.5,8.5S4.1,17.2,4.1,12.5S7.9,4,12.6,4C14.8,4,16.8,4.9,18.4,6.2 C15.7,7.3,13.8,9.7,13.8,12.5s1.9,5.2,4.6,6.3C17.7,19.6,16.3,20,14.9,20c-3.6,0-6.5-2.9-6.5-6.5s2.9-6.5,6.5-6.5 C15.5,7,16,7.2,16.5,7.5C15.1,8.3,14.1,9.8,14.1,11.5c0,2.1,1.7,3.8,3.8,3.8c0.7,0,1.4-0.2,2-0.6c0.3,0.9,0.5,1.8,0.5,2.8z"/>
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
