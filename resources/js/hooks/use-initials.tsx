import { useCallback } from 'react';

export type GetInitialsFn = (firstName: string, lastName: string) => string;

function getInitial(name: string): string {
    return Array.from(name)[0] ?? '';
}

export function useInitials(): GetInitialsFn {
    return useCallback((firstName: string, lastName: string): string => {
        const firstInitial = getInitial(firstName.trim());
        const lastInitial = getInitial(lastName.trim());

        if (!firstInitial && !lastInitial) {
            return '';
        }

        if (!firstInitial) {
            return lastInitial.toUpperCase();
        }

        if (!lastInitial) {
            return firstInitial.toUpperCase();
        }

        return `${firstInitial}${lastInitial}`.toUpperCase();
    }, []);
}
