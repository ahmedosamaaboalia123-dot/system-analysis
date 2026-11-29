export const money = (n: number, cur = 'EGP') => new Intl.NumberFormat('ar-EG-u-nu-latn', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n);
