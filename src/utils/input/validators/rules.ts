import i18n from '@/i18n';

const t = i18n.global.t;

export const regex = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    // cyrillic: /^[а-яё\s]+$/i,
    // latin: /^[a-z\s]+$/i,
};

export const validationMessages = {
    required: () => t('bc.validation.required'),
    minLen: (len: number) => t('bc.validation.minLen', { len }),
    maxLen: (len: number) => t('bc.validation.maxLen', { len }),
    equalLength: (len: number) => t('bc.validation.equalLength', { len }),
    email: () => t('bc.validation.email'),
};