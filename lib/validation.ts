/** Validation rules for the account forms. */

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type FieldErrors = Record<string, string | undefined>;

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export function validateRegistration(input: RegisterInput): FieldErrors {
  const errors: FieldErrors = {};
  if (input.name.trim().length < 2) errors.name = "Please enter your full name.";
  if (!EMAIL_PATTERN.test(input.email.trim())) errors.email = "Please enter a valid email address.";
  if (input.password.length < 6) errors.password = "Password must be at least 6 characters.";
  if (input.confirmPassword !== input.password) errors.confirmPassword = "Passwords do not match.";
  return errors;
}

export function hasErrors(errors: FieldErrors) {
  return Object.values(errors).some(Boolean);
}
