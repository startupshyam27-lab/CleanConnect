export const USER_ROLES = {
    WORKER: 'WORKER',
    HOMEOWNER: 'HOMEOWNER',
    ADMIN: 'ADMIN',
} as const;

export const GENDER = {
    MALE: 'MALE',
    FEMALE: 'FEMALE',
} as const;

export const SUBSCRIPTION_STATUS = {
    ACTIVE: 'ACTIVE',
    EXPIRED: 'EXPIRED',
    CANCELLED: 'CANCELLED',
} as const;

export const DEFAULT_PROFILE_PHOTO = '/images/default-avatar.png';

export const CLEANING_SERVICES = [
    'Regular Cleaning',
    'Deep Cleaning',
    'Kitchen Cleaning',
    'Bathroom Cleaning',
    'Floor Mopping',
    'Dusting',
    'Window Cleaning',
    'Utensil Washing',
];
