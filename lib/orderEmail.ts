// The shopper's email for order lookup. Kept in session storage so that it
// never appears in a page URL.
const KEY = "shopstream.orderEmail";

export function readOrderEmail(): string | null {
  try {
    return window.sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function saveOrderEmail(email: string): void {
  try {
    window.sessionStorage.setItem(KEY, email);
  } catch {
    // storage blocked: the order page will ask for the email
  }
}
