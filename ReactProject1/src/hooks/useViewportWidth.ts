import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
    window.addEventListener('resize', onChange);
    return () => window.removeEventListener('resize', onChange);
};

export const useViewportWidth = () => useSyncExternalStore(subscribe, () => window.innerWidth);
