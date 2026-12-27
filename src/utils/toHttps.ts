const INSECURE_PUBLIC_URL = /^http:\/\/(?!localhost|127\.|10\.|192\.168\.|\[::1\])/i;

/**
 * http → https для адраса выявы. У старых артыкулах адрасы нашага сховішча запісаныя з http,
 * а па http яно аддае 404. Лакальны бэкэнд не чапаем: ён працуе толькі па http.
 */
export const toHttps = (url: string) => url.replace(INSECURE_PUBLIC_URL, 'https://');
