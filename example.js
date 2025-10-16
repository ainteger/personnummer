// Validate Swedish personal identity number (personnummer)
function isValidSwedishPersonalNumber(pnr) {
  if (!pnr) return false;

  const clean = pnr.replace(/\D/g, "");
  if (clean.length < 6) return false;

  // Handle optional century correction
  const separator = pnr.includes("+") ? "+" : "-";
  const today = new Date();
  const currentYear = today.getFullYear();

  let year = parseInt(clean.substring(0, 2), 10);
  const month = parseInt(clean.substring(2, 4), 10);
  const day = parseInt(clean.substring(4, 6), 10);

  // Determine full year
  let fullYear = currentYear - (currentYear % 100) + year;
  if (separator === "+") fullYear -= 100;
  else if (fullYear > currentYear) fullYear -= 100;

  // Check if date is valid
  const date = new Date(fullYear, month - 1, day);
  if (isNaN(date.getTime()) || date.getMonth() + 1 !== month || date.getDate() !== day) {
    return false;
  }

  // Only date part entered => valid
  if (clean.length === 6) return true;

  // 10 digits (YYMMDDXXXX) => Luhn validation
  if (clean.length === 10) {
    const lastTen = clean.slice(-10);
    return luhnCheck(lastTen);
  }

  return false;
}

// Luhn checksum algorithm
function luhnCheck(num) {
  let sum = 0;
  for (let i = 0; i < num.length; i++) {
    let n = parseInt(num[num.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

// --- Example tests ---
console.log(isValidSwedishPersonalNumber("850709")); // true (valid date only)
console.log(isValidSwedishPersonalNumber("850709-9805")); // depends on control digit
console.log(isValidSwedishPersonalNumber("990230+1234")); // invalid (no Feb 30)
