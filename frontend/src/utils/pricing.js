// Pricing Constants
export const MARKUP_RATE = 0.16;
export const VAT_RATE = 0.21;
export const FREESTAYS_DISCOUNT = 0.15;
export const BOOKING_FEE = 15.00;
export const PASS_ONE_TIME_PRICE = 35.00;
export const PASS_ANNUAL_PRICE = 129.00;

// Board type checker
export const isPackageBoard = (boardType) => {
  if (!boardType) return false;
  const lower = boardType.toLowerCase();
  return ['half board', 'full board', 'all inclusive', 'halfboard', 'fullboard', 'allinclusive'].some(pkg => lower.includes(pkg));
};

// Pricing calculator
export const calculatePricing = (nettPrice, hasValidPass, passPurchaseType = null) => {
  const markup = nettPrice * MARKUP_RATE;
  const vatOnMarkup = markup * VAT_RATE;
  const priceBeforeDiscount = nettPrice + markup + vatOnMarkup;
  
  const applyDiscount = hasValidPass || passPurchaseType;
  let discountAmount = 0;
  let roomTotal = priceBeforeDiscount;
  
  if (applyDiscount) {
    discountAmount = priceBeforeDiscount * FREESTAYS_DISCOUNT;
    roomTotal = priceBeforeDiscount - discountAmount;
  }
  
  const bookingFee = passPurchaseType ? 0 : BOOKING_FEE;
  let passPrice = 0;
  if (passPurchaseType === 'one_time') passPrice = PASS_ONE_TIME_PRICE;
  if (passPurchaseType === 'annual') passPrice = PASS_ANNUAL_PRICE;
  
  const finalTotal = roomTotal + bookingFee + passPrice;
  
  return {
    nettPrice,
    markup,
    vatOnMarkup,
    priceBeforeDiscount,
    discountApplied: applyDiscount,
    discountAmount,
    roomTotal,
    bookingFee,
    passPrice,
    finalTotal,
    potentialSavings: applyDiscount ? 0 : priceBeforeDiscount * FREESTAYS_DISCOUNT
  };
};
