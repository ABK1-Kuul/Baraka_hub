import type { SVGProps } from "react";

export const StarAndCrescent = (props: SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2c-4.97 0-9 4.03-9 9s4.03 9 9 9c.79 0 1.55-.1 2.28-.29.23-.06.33-.33.15-.52l-.39-.42c-.52-.57-.33-1.5.33-1.78.93-.39 1.7-1.07 2.2-1.94.13-.23.42-.23.55 0 .5.87 1.27 1.55 2.2 1.94.66.28.85 1.21.33 1.78l-.39.42c-.18.19-.08.46.15.52.73.19 1.49.29 2.28.29 0-4.97-4.03-9-9-9zM18.5 6l-1.17 2.33L15 9.5l2.33 1.17L18.5 13l1.17-2.33L22 9.5l-2.33-1.17L18.5 6z"/>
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
