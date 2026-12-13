const COMMON_PASSWORDS = new Set([
  "password",
  "password1",
  "password123",
  "123456",
  "1234567",
  "12345678",
  "123456789",
  "1234567890",
  "qwerty",
  "qwerty123",
  "qwertyuiop",
  "abc123",
  "letmein",
  "welcome",
  "admin",
  "admin123",
  "iloveyou",
  "monkey",
  "dragon",
  "baseball",
  "football",
  "princess",
  "sunshine",
  "master",
  "passw0rd",
  "p@ssword",
  "p@ssw0rd",
  "111111",
  "000000",
  "123123",
  "654321",
  "pakistan",
  "pakistan123",
  "karachi",
  "lahore",
  "islamabad",
  "smartprep",
  "smartprep123",
  "test1234",
  "changeme",
  "trustno1",
]);

export interface PasswordEvaluation {
  score: 0 | 1 | 2 | 3 | 4;
  label: "" | "Weak" | "Fair" | "Good" | "Strong";
  isValid: boolean;
  reason: string;
}

export function isCommonPassword(password: string, email?: string): boolean {
  const normalized = password.trim().toLowerCase();
  if (!normalized) return false;
  if (COMMON_PASSWORDS.has(normalized)) return true;

  // Strip trailing digits/symbols and recheck base word (e.g. "Password1!" -> "password")
  const stripped = normalized.replace(/[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]+$/g, "");
  if (stripped.length >= 4 && COMMON_PASSWORDS.has(stripped)) return true;

  // Block repeated single character ("aaaaaaaa")
  if (/(.)\1{4,}/.test(normalized)) return true;

  // Block simple keyboard/digit sequences
  if ("01234567890".includes(normalized) || "9876543210".includes(normalized)) return true;

  // Block containing user's email local-part
  if (email && email.includes("@")) {
    const local = email.split("@")[0].trim().toLowerCase();
    if (local.length >= 4 && normalized.includes(local)) return true;
  }

  return false;
}

export function evaluatePassword(password: string, email?: string): PasswordEvaluation {
  if (!password) {
    return { score: 0, label: "", isValid: false, reason: "" };
  }

  const hasMinLen = password.length >= 8;
  const hasLongLen = password.length >= 12;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const common = isCommonPassword(password, email);

  if (common) {
    return {
      score: 1,
      label: "Weak",
      isValid: false,
      reason: "Too common — choose a less predictable password",
    };
  }

  const missing: string[] = [];
  if (!hasMinLen) missing.push("8+ characters");
  if (!hasUpper) missing.push("uppercase letter");
  if (!hasLower) missing.push("lowercase letter");
  if (!hasNumber) missing.push("number");
  if (!hasSymbol) missing.push("symbol");

  if (missing.length === 0) {
    return {
      score: hasLongLen ? 4 : 3,
      label: hasLongLen ? "Strong" : "Good",
      isValid: true,
      reason: hasLongLen ? "Strong" : "Good — add a few more characters to strengthen",
    };
  }

  const passedCount = [hasMinLen, hasUpper, hasLower, hasNumber, hasSymbol].filter(Boolean).length;
  if (passedCount <= 2) {
    return {
      score: 1,
      label: "Weak",
      isValid: false,
      reason: `Add ${missing.slice(0, 2).join(" & ")}`,
    };
  }

  return {
    score: 2,
    label: "Fair",
    isValid: false,
    reason: `Add ${missing.slice(0, 2).join(" & ")}`,
  };
}

const WORDS = [
  "Velvet", "Moth", "Arcade", "Cedar", "Comet", "Prism", "Harbor", "Lantern",
  "Cobalt", "Quill", "Atlas", "Beacon", "Summit", "Canyon", "Timber", "Horizon",
  "Pebble", "Spark", "Falcon", "Glacier", "Meadow", "Bramble", "Quartz", "Signal",
];
const SYMBOLS = ["!", "@", "#", "$", "%", "&", "*"];

export function generateStrongPassword(): string {
  const rand = (max: number) => {
    if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
      const arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);
      return arr[0] % max;
    }
    return Math.floor(Math.random() * max);
  };

  const w1 = WORDS[rand(WORDS.length)];
  let w2 = WORDS[rand(WORDS.length)];
  while (w2 === w1) w2 = WORDS[rand(WORDS.length)];
  let w3 = WORDS[rand(WORDS.length)];
  while (w3 === w1 || w3 === w2) w3 = WORDS[rand(WORDS.length)];
  const digit = rand(90) + 10;
  const sym = SYMBOLS[rand(SYMBOLS.length)];

  return `${w1}-${w2}-${w3}-${digit}${sym}`;
}
