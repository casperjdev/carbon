'use client';

import { addFavorite, removeFavourite } from '@/actions/user';
import { Button } from '../ui/Button';
import { MotorcycleRef } from '@/types/vehicles';
import { useTransition } from 'react';

type ItemFavoriteButtonProps = {
    item: MotorcycleRef;
    isFavorite: boolean;
};

export const ItemFavoriteButton = ({ item, isFavorite }: ItemFavoriteButtonProps) => {
    const [isPending, startTransition] = useTransition();

    const handleClick = () => {
        startTransition(async () => {
            if (isFavorite) {
                await removeFavourite(item);
            } else {
                await addFavorite(item);
            }
        });
    };

    return (
        <Button type='button' disabled={isPending} onClick={handleClick}>
            {isFavorite ? 'Remove from Favourites' : 'Add to Favourites'}
        </Button>
    );
};