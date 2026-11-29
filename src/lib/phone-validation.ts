type PhoneRule = {
  min: number;
  max: number;
  pattern?: RegExp;
  hint: string;
};

const phoneRules: Record<string, PhoneRule> = {
  "+252": {
    min: 9,
    max: 9,
    pattern: /^(61|77|68|62|71)\d{7}$/,
    hint: "Somali mobile must be 9 digits and start with 61, 77, 68, 62, or 71.",
  },
  "+254": {
    min: 9,
    max: 9,
    pattern: /^(7|1)\d{8}$/,
    hint: "Kenyan mobile must be 9 digits and usually starts with 7 or 1.",
  },
  "+251": {
    min: 9,
    max: 9,
    pattern: /^9\d{8}$/,
    hint: "Ethiopian mobile must be 9 digits and usually starts with 9.",
  },
  "+1": {
    min: 10,
    max: 10,
    hint: "US mobile must be 10 digits.",
  },
  "+44": {
    min: 10,
    max: 10,
    pattern: /^7\d{9}$/,
    hint: "UK mobile must be 10 digits and usually starts with 7.",
  },
  "+971": {
    min: 9,
    max: 9,
    pattern: /^5\d{8}$/,
    hint: "UAE mobile must be 9 digits and usually starts with 5.",
  },
};

export function normalizeLocalMobile(value: string) {
  return value.replace(/\D/g, "").replace(/^0+/, "");
}

export function validateMobile(countryCode: string, value: string) {
  const digits = normalizeLocalMobile(value);
  const rule = phoneRules[countryCode] ?? { min: 6, max: 15, hint: "Mobile number must be 6 to 15 digits." };

  if (digits.length < rule.min || digits.length > rule.max) {
    return { ok: false, digits, error: rule.hint };
  }

  if (rule.pattern && !rule.pattern.test(digits)) {
    return { ok: false, digits, error: rule.hint };
  }

  return { ok: true, digits, error: "" };
}
