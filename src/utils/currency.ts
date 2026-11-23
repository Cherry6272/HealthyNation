// Currency & Monetary Utilities
// Integer paise arithmetic ensures 100% precision with zero floating point drift.

export function formatPaiseToInr(paise: number, includeDecimals = true): string {
  const rupees = (paise || 0) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: includeDecimals ? 2 : 0,
    maximumFractionDigits: includeDecimals ? 2 : 0,
  }).format(rupees);
}

export function formatPaiseSimple(paise: number): string {
  const rupees = (paise || 0) / 100;
  return `₹${rupees.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export function inrToPaise(rupees: number): number {
  return Math.round(Number(rupees || 0) * 100);
}

export function paiseToRupees(paise: number): number {
  return (paise || 0) / 100;
}

/**
 * Calculates GST breakdown given total order amount in paise and GST percentage.
 * For inclusive pricing: base = total / (1 + rate/100)
 */
export function calculateGstBreakdown(totalPaise: number, gstPercent: number) {
  if (!gstPercent || gstPercent <= 0) {
    return {
      basePaise: totalPaise,
      gstPaise: 0,
      cgstPaise: 0,
      sgstPaise: 0,
    };
  }
  const basePaise = Math.round(totalPaise / (1 + gstPercent / 100));
  const gstPaise = totalPaise - basePaise;
  const halfGst = Math.round(gstPaise / 2);
  return {
    basePaise,
    gstPaise,
    cgstPaise: halfGst,
    sgstPaise: gstPaise - halfGst,
  };
}

