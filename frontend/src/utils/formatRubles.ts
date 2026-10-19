const rubleNumberFormat = new Intl.NumberFormat('ru-RU')

export function formatRubles(amount: number): string {
  return `${rubleNumberFormat.format(amount)} ₽`
}
