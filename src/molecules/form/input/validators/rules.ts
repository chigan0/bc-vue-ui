import { t } from '../../../../core/i18n';

export const regex = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    url: /^https?:\/\/[^\s/$.?#][^\s]*\.[^\s]*$/i,
    // cyrillic: /^[а-яё\s]+$/i,
    // latin: /^[a-z\s]+$/i,
};

export const validationMessages = {
    required: () => t('bc.validation.required'),
    minLen: (len: number) => t('bc.validation.minLen', { len }),
    maxLen: (len: number) => t('bc.validation.maxLen', { len }),
    equalLength: (len: number) => t('bc.validation.equalLength', { len }),
    email: () => t('bc.validation.email'),
    url: () => t('bc.validation.url'),
};