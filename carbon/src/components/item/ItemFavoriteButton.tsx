'use client';

import { useEffect, useRef, useState } from 'react';
import { addFavorite, removeFavourite } from '@/actions/user';
import { Button } from '../ui/Button';
import { MotorcycleRef } from '@/types/vehicles';

type ItemFavoriteButtonProps = {
	item: MotorcycleRef;
	isFavorite: boolean;
};

export const ItemFavoriteButton = ({ item, isFavorite }: ItemFavoriteButtonProps) => {
	const [fav, setFav] = useState(isFavorite);
	const desired = useRef(isFavorite);
	const confirmed = useRef(isFavorite);
	const inFlight = useRef(false);

	useEffect(() => {
		if (inFlight.current) return;
		desired.current = isFavorite;
		confirmed.current = isFavorite;
		setFav(isFavorite);
	}, [isFavorite]);

	const sync = async () => {
		inFlight.current = true;
		try {
			while (confirmed.current !== desired.current) {
				const target = desired.current;
				if (target) await addFavorite(item);
				else await removeFavourite(item);
				confirmed.current = target;
			}
		} catch (err) {
			console.error(err);
			desired.current = confirmed.current;
			setFav(confirmed.current);
		} finally {
			inFlight.current = false;
		}
	};

	const handleClick = () => {
		desired.current = !desired.current;
		setFav(desired.current);
		if (!inFlight.current) sync();
	};

	return (
		<Button type='button' onClick={handleClick}>
			{fav ? 'Remove from Favourites' : 'Add to Favourites'}
		</Button>
	);
};
