// The currencies a business can choose. Must match 'currencies' in backend/config/marketing.php.
export const CURRENCIES = [
  { code: 'PKR', label: 'Pakistani rupee' },
  { code: 'USD', label: 'US dollar' },
  { code: 'GBP', label: 'British pound' },
  { code: 'EUR', label: 'Euro' },
  { code: 'AED', label: 'UAE dirham' },
  { code: 'SAR', label: 'Saudi riyal' },
]

export const DEFAULT_CURRENCY = 'PKR'

// 1500 and "USD" become "USD 1,500". Rupees use Pakistani grouping, others the usual one.
export function money(amount, currency = DEFAULT_CURRENCY) {
  const locale = currency === 'PKR' ? 'en-PK' : 'en-GB'
  return `${currency} ${Math.round(Number(amount) || 0).toLocaleString(locale)}`
}