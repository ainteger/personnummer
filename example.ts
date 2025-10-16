// Validate Swedish personal identity number (personnummer)
function isValidSwedishPersonalNumber(pnr: string): boolean {
  if (!pnr) return false;

  const clean = pnr.replace(/\D/g, "");
  if (clean.length < 6) return false;

  const separator = pnr.includes("+") ? "+" : "-";
  const today = new Date();
  const currentYear = today.getFullYear();

  const year = parseInt(clean.substring(0, 2), 10);
  const month = parseInt(clean.substring(2, 4), 10);
  const day = parseInt(clean.substring(4, 6), 10);

  // Century correction
  let fullYear = currentYear - (currentYear % 100) + year;
  if (separator === "+") fullYear -= 100;
  else if (fullYear > currentYear) fullYear -= 100;

  const date = new Date(fullYear, month - 1, day);
  if (isNaN(date.getTime()) || date.getMonth() + 1 !== month || date.getDate() !== day) {
    return false;
  }

  if (clean.length === 6) return true;

  if (clean.length === 10) {
    const lastTen = clean.slice(-10);
    return luhnCheck(lastTen);
  }

  return false;
}

// Luhn checksum algorithm
function luhnCheck(num: string): boolean {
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

// --- Example unit tests ---
const tests: [string, boolean][] = [
  ["850709", true],
  ["850709-9805", true], // valid
  ["990230-1234", false], // invalid date
  ["191212+9807", true], // over 100 years old
  ["001231-1234", false], // wrong control digit
];

tests.forEach(([pnr, expected]) =>
  console.log(`${pnr}: ${isValidSwedishPersonalNumber(pnr)} (expected ${expected})`)
);
