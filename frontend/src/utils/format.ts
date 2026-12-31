export function formatBDT(amount: number | undefined | null): string {
  const num = Number(amount || 0);
  return `৳${num.toLocaleString('en-BD', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(dateStr?: string): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr?: string): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function hasValidDiscount(price: number, discountPrice?: number | null): boolean {
  return (
    discountPrice !== null &&
    discountPrice !== undefined &&
    Number(discountPrice) > 0 &&
    Number(discountPrice) < Number(price)
  );
}

export function getEffectivePrice(price: number, discountPrice?: number | null): number {
  if (hasValidDiscount(price, discountPrice)) {
    return Number(discountPrice);
  }
  return price;
}

export function getPrimaryImage(images?: Array<{ url: string; isPrimary?: boolean }>): string {
  if (!images || images.length === 0) return '';
  return images.find((img) => img.isPrimary)?.url || images[0]?.url || '';
}

export function splitPhoneNumbers(phone?: string): string[] {
  if (!phone) return [];
  return phone
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
}

export function getPrimaryPhone(phone?: string): string {
  return splitPhoneNumbers(phone)[0] || '+880 1737 634507';
}

export function toTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

export function getAvailabilityLabel(status: string, stock?: number): {
  label: string;
  tone: 'success' | 'danger' | 'warning' | 'neutral';
} {
  if (status === 'discontinued') return { label: 'Discontinued', tone: 'neutral' };
  if (status === 'preorder') return { label: 'Pre-Order', tone: 'warning' };
  if (status === 'out_of_stock' || (stock !== undefined && stock <= 0)) {
    return { label: 'Out of Stock', tone: 'danger' };
  }
  return { label: 'In Stock', tone: 'success' };
}

export function getOrderStatusClass(status: string): string {
  switch (status) {
    case 'Delivered':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Shipped':
      return 'bg-sky-50 text-sky-700 border-sky-200';
    case 'Confirmed':
    case 'Processing':
      return 'bg-brand-primary-tint text-brand-primary border-brand-primary-soft';
    case 'Cancelled':
      return 'bg-red-50 text-red-700 border-red-200';
    default:
      return 'bg-amber-50 text-amber-800 border-amber-200';
  }
}

export function getPaymentStatusClass(status: string): string {
  switch (status) {
    case 'Verified':
    case 'Paid':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Rejected':
      return 'bg-red-50 text-red-700 border-red-200';
    case 'Refunded':
      return 'bg-slate-100 text-slate-700 border-slate-300';
    case 'Awaiting Verification':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    default:
      return 'bg-sky-50 text-sky-700 border-sky-200';
  }
}

export function formatPaymentMethod(method: string): string {
  switch (method) {
    case 'bank_transfer':
      return 'Online Bank Transfer';
    case 'bkash':
      return 'bKash Payment';
    case 'cash_on_delivery':
      return 'Cash on Delivery';
    default:
      return method;
  }
}

export function extractErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (typeof error === 'object' && error !== null) {
    const err = error as {
      response?: { data?: { message?: string; details?: Array<{ message?: string }> } };
      message?: string;
    };
    if (err.response?.data?.message) return err.response.data.message;
    if (err.response?.data?.details?.[0]?.message) return err.response.data.details[0].message;
    if (err.message) return err.message;
  }
  return fallback;
}

export const BANGLADESH_DISTRICTS = [
  'Chattogram',
  'Dhaka',
  'Bagerhat',
  'Bandarban',
  'Barguna',
  'Barishal',
  'Bhola',
  'Bogura',
  'Brahmanbaria',
  'Chandpur',
  'Chapainawabganj',
  'Chuadanga',
  "Cox's Bazar",
  'Cumilla',
  'Dinajpur',
  'Faridpur',
  'Feni',
  'Gaibandha',
  'Gazipur',
  'Gopalganj',
  'Habiganj',
  'Jamalpur',
  'Jashore',
  'Jhalokati',
  'Jhenaidah',
  'Joypurhat',
  'Khagrachhari',
  'Khulna',
  'Kishoreganj',
  'Kurigram',
  'Kushtia',
  'Lakshmipur',
  'Lalmonirhat',
  'Madaripur',
  'Magura',
  'Manikganj',
  'Meherpur',
  'Moulvibazar',
  'Munshiganj',
  'Mymensingh',
  'Naogaon',
  'Narail',
  'Narayanganj',
  'Narsingdi',
  'Natore',
  'Netrokona',
  'Nilphamari',
  'Noakhali',
  'Pabna',
  'Panchagarh',
  'Patuakhali',
  'Pirojpur',
  'Rajbari',
  'Rajshahi',
  'Rangamati',
  'Rangpur',
  'Satkhira',
  'Shariatpur',
  'Sherpur',
  'Sirajganj',
  'Sunamganj',
  'Sylhet',
  'Tangail',
  'Thakurgaon',
];
