const euros = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const days = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })

export const formatPrice = (value) => `${euros.format(value)} €`

export const formatDay = (date) => days.format(new Date(`${date}T12:00`))
