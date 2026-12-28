import { config } from '../../lib/config.ts';
import { text } from '../../lib/text.ts';

// Teacher, contact and footer text from config.json. Nothing is shown when all are empty.
export default function Footer() {
  const { teacher, footer, contact } = config;
  const links = [
    contact.phone && { href: `tel:${contact.phone.replace(/[^\d+]/g, '')}`, label: text.phone(contact.phone) },
    contact.email && { href: `mailto:${contact.email}`, label: contact.email },
    contact.zalo && { href: contact.zalo, label: text.zalo },
    contact.website && { href: contact.website, label: text.website },
  ].filter((link) => link !== '');
  if (!teacher && !footer && links.length === 0) return null;

  return (
    <footer className="footer">
      {teacher && <p>{text.teacher(teacher)}</p>}
      {links.length > 0 && (
        <p className="footer-links">
          {links.map((link) => (
            <a key={link.href} href={link.href} rel="noopener noreferrer"
              target={link.href.startsWith('https:') ? '_blank' : undefined}>{link.label}</a>
          ))}
        </p>
      )}
      {footer && <p>{footer}</p>}
    </footer>
  );
}
