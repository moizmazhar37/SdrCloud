import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function obscureEmail(email: string | undefined | null): string {
    if (!email) return '';
    const [username, domain] = email.split('@');
    if (!domain || username.length <= 2) {
        return email; // Not a valid email or username is too short to obscure
    }
    const firstChar = username[0];
    const lastChar = username[username.length - 1];
    const obscuredUsername = `${firstChar}...${lastChar}`;
    return `${obscuredUsername}@${domain}`;
};
