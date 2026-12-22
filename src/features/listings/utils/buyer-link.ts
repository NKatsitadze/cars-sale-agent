/** The public link buyers open (or reach by scanning the QR code): `<app>/s/<slug>`. */
export function buyerLink(appUrl: string, slug: string): string {
  return `${appUrl.replace(/\/+$/, '')}/s/${slug}`;
}
