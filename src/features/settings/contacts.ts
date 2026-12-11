export type SupportContact = Readonly<{
  label: string;
  url: string;
}>;

// Add only public contact details approved by the project owner.
const approvedContacts: readonly SupportContact[] = [];

const domainLabel = '[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?';
const domain = `(?:${domainLabel}\\.)+${domainLabel}`;
const emailLink = new RegExp(`^mailto:[a-z0-9_+-]+(?:\\.[a-z0-9_+-]+)*@${domain}$`, 'i');
const webLink = new RegExp(`^https://${domain}(?::([0-9]{1,5}))?(?:[/?#].*)?$`, 'i');

export function isSupportUrl(value: string): boolean {
  if (
    /[\s\\]/u.test(value) ||
    /%0[ad]|%(?![\da-f]{2})/i.test(value) ||
    Array.from(value).some((character) => {
      const code = character.charCodeAt(0);
      return code < 32 || (code >= 127 && code <= 159);
    })
  ) {
    return false;
  }

  if (emailLink.test(value)) {
    return true;
  }

  const match = webLink.exec(value);
  if (!match) {
    return false;
  }

  const port = match[1];
  return port === undefined || (Number(port) > 0 && Number(port) <= 65535);
}

export function getSupportContacts(
  entries: readonly SupportContact[] = approvedContacts,
): SupportContact[] {
  const validContacts: SupportContact[] = [];
  const seen = new Set<string>();

  for (const { label, url } of entries) {
    const displayLabel = label.trim();
    if (displayLabel && isSupportUrl(url) && !seen.has(url)) {
      validContacts.push({ label: displayLabel, url });
      seen.add(url);
    }
  }

  return validContacts;
}

export async function openSupportContact(
  contact: SupportContact,
  openUrl: (url: string) => Promise<unknown>,
): Promise<'opened' | 'unavailable' | 'invalid'> {
  if (!isSupportUrl(contact.url)) {
    return 'invalid';
  }

  try {
    await openUrl(contact.url);
    return 'opened';
  } catch {
    return 'unavailable';
  }
}
