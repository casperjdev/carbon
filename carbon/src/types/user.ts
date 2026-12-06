// types/user.ts
import type { MotorcycleRef } from './vehicles';

export type FavoriteRow = MotorcycleRef & { user_id: string };
