import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency: string = 'XOF') {
  const symbols: { [key: string]: string } = {
    'EUR': '€',
    'USD': '$',
    'XOF': 'FCFA',
    'XAF': 'FCFA'
  }
  
  const symbol = symbols[currency] || currency
  const isAfter = currency === 'XOF' || currency === 'XAF' || currency === 'EUR'
  
  // Format with French locale which uses spaces as thousands separators
  // and set decimals to max 1
  const formatted = new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(amount).replace(/\u00A0/g, ' ').replace(/\u202F/g, ' ')

  return isAfter ? `${formatted} ${symbol}` : `${symbol}${formatted}`
}

export function getCurrencySymbol(currency: string = 'XOF') {
  const symbols: { [key: string]: string } = {
    'EUR': '€',
    'USD': '$',
    'XOF': 'FCFA',
    'XAF': 'FCFA'
  }
  return symbols[currency] || currency
}
