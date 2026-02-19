export const BASE_RATES = {
  15: 450,
  20: 550,
  30: 700,
};

export const FEES = {
  extraDayRate: 10,       // per day after 7 days
  distanceRate: 1.30,     // per mile
  act90Fee: 50,           // flat PA Act-90 disposal fee
  includedDays: 7,        // days included in base rate
};

export const DISCOUNTS = {
  company: { label: 'Company Client', type: 'pct', value: 10, enabled: true },
  multiDumpster: { label: 'Multi-Dumpster (2+)', type: 'pct', value: 5, enabled: true },
  longTerm: { label: 'Long-Term (>30 days)', type: 'pct', value: 7, enabled: true },
  returnedClient: { label: 'Returned Client', type: 'pct', value: 5, enabled: true },
};

export function calculateQuotePrice({
  size = 20,
  quantity = 1,
  days = 7,
  miles = 0,
  clientType = 'individual',
  overridePricing = null,
}) {
  const rates = overridePricing?.baseRates || BASE_RATES;
  const fees = overridePricing?.fees || FEES;
  const discounts = overridePricing?.discounts || DISCOUNTS;

  const baseRate = (rates[size] || 550) * quantity;
  const extraDays = Math.max(0, days - fees.includedDays) * fees.extraDayRate * quantity;
  const distanceFee = parseFloat((miles * fees.distanceRate).toFixed(2));
  const act90Fee = fees.act90Fee;

  let discountPctSum = 0;
  let discountAmtSum = 0;
  const appliedDiscounts = [];

  const checkDiscount = (d) => {
    if (!d || !d.enabled) return;
    const val = Number(d.value !== undefined ? d.value : (d.pct || 0)) || 0;
    if (d.type === 'amount') {
      discountAmtSum += val;
    } else {
      discountPctSum += val;
    }
    appliedDiscounts.push({ label: d.label, type: d.type || 'pct', value: val });
  };

  if (clientType === 'company') checkDiscount(discounts.company);
  if (quantity >= 2) checkDiscount(discounts.multiDumpster);
  if (days > 30) checkDiscount(discounts.longTerm);

  const discountFromPct = parseFloat(((baseRate * discountPctSum) / 100).toFixed(2));
  const totalDiscountAmt = parseFloat((discountFromPct + discountAmtSum).toFixed(2));
  const subtotal = baseRate + extraDays + distanceFee + act90Fee;
  const total = parseFloat((subtotal - totalDiscountAmt).toFixed(2));

  return {
    baseRate,
    extraDays,
    distanceFee,
    act90Fee,
    discountPct: discountPctSum,
    discountFromPct,
    discountAmt: totalDiscountAmt,
    appliedDiscounts,
    subtotal,
    total,
  };
}

// Safe version without typo
export function calcPrice({
  size = 20,
  quantity = 1,
  days = 7,
  miles = 0,
  clientType = 'individual',
  overridePricing = null,
}) {
  const rates = (overridePricing && overridePricing.baseRates) ? overridePricing.baseRates : BASE_RATES;
  const fees = (overridePricing && overridePricing.fees) ? overridePricing.fees : FEES;
  const discounts = (overridePricing && overridePricing.discounts) ? overridePricing.discounts : DISCOUNTS;

  const baseRate = (rates[size] || 550) * quantity;
  const extraDays = Math.max(0, days - fees.includedDays) * fees.extraDayRate * quantity;
  const distanceFee = parseFloat((miles * fees.distanceRate).toFixed(2));
  const act90Fee = fees.act90Fee;

  let discountPctSum = 0;
  let discountAmtSum = 0;
  const appliedDiscounts = [];

  const checkDiscount = (d) => {
    if (!d || !d.enabled) return;
    if (d.type === 'amount') {
      discountAmtSum += (d.value || 0);
    } else {
      const val = d.value !== undefined ? d.value : (d.pct || 0);
      discountPctSum += val;
    }
    appliedDiscounts.push({ label: d.label, type: d.type || 'pct', value: d.value !== undefined ? d.value : d.pct });
  };

  if (clientType === 'company') checkDiscount(discounts.company);
  if (quantity >= 2) checkDiscount(discounts.multiDumpster);
  if (days > 30) checkDiscount(discounts.longTerm);

  const discountFromPct = parseFloat(((baseRate * discountPctSum) / 100).toFixed(2));
  const totalDiscountAmt = parseFloat((discountFromPct + discountAmtSum).toFixed(2));
  const subtotal = baseRate + extraDays + distanceFee + act90Fee;
  const total = parseFloat((subtotal - totalDiscountAmt).toFixed(2));

  return {
    baseRate,
    extraDays,
    distanceFee,
    act90Fee,
    discountPct: discountPctSum,
    discountFromPct,
    discountAmt: totalDiscountAmt,
    appliedDiscounts,
    subtotal,
    total,
  };
}
