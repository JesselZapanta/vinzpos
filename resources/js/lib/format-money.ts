/**
 * Format a number as money with thousands separators and two decimal places.
 *
 * @example formatMoney(1234567.5) -> "1,234,567.50"
 */
export function formatMoney(amount: number | string | null | undefined): string {
    const value = Number(amount ?? 0);

    if (!Number.isFinite(value)) {
        return '0.00';
    }

    return value.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}
