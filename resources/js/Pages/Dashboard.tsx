import { useEffect } from 'react';
import { router } from '@inertiajs/react';

export default function Dashboard() {
    useEffect(() => {
        router.visit(route('matches.index'));
    }, []);

    return null;
}
