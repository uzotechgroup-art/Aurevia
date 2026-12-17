export function authDestination(value: unknown, fallback = '/bank'): string {
 if (typeof value !== 'string' || /[\\\u0000-\u001f]/.test(value)) return fallback;
 if (!/^\/(bank|admin|apply)(\/|\?|#|$)/.test(value)) return fallback;
 return value;
}
