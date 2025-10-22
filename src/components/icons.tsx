import type { SVGProps } from "react";

export const StarAndCrescent = (props: SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" {...props}>
      <path d="M232.4 128.9c-.8 33-15.1 63.8-39.2 87.9s-54.9 38.4-87.9 39.2c-3.5.1-6.9-.1-10.3-.5-4.2-.5-6.3-5.7-4-9.3 22.5-35.3 12.3-83-23-105.5s-83-12.3-105.5 23c-3.6 5.7.4 12.5 6.2 12.5h.2c33 .8 63.8 15.1 87.9 39.2s38.4 54.9 39.2 87.9c.1 3.5-.1 6.9-.5 10.3-.5 4.2-5.7 6.3-9.3 4-35.3-22.5-83-12.3-105.5 23s-12.3 83 23 105.5c5.7 3.6 12.5-.4 12.5-6.2v-.2c.8-33 15.1-63.8 39.2-87.9s54.9-38.4 87.9-39.2c66.4-1.6 121.2-56.4 119.6-122.8-.2-6.8-6.9-11.8-13.6-11.6-66.3 1.5-121.1 56.3-119.6 122.7zM192 96l-12.2-4.5-4.5-12.2-4.5 12.2-12.2 4.5 12.2 4.5 4.5 12.2 4.5-12.2L192 96z"/>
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
