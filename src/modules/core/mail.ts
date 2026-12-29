import 'server-only';
import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';

export type MailMessage = {
  uid: number;
  subject: string;
  html: string;
  text: string;
  date: string;
};

type MailboxConfig = {
  host: string;
  port: number;
  user: string;
  pass: string;
  mailbox: string;
};

const config = (): MailboxConfig => ({
  host: process.env.IMAP_HOST || '127.0.0.1',
  port: Number(process.env.IMAP_PORT || 1143),
  user: process.env.IMAP_USER || '',
  pass: process.env.IMAP_PASS || '',
  mailbox: process.env.IMAP_MAILBOX || 'INBOX',
});

export const isMailConfigured = () => {
  const { user, pass } = config();
  return user !== '' && pass !== '';
};

const DAY = 24 * 60 * 60 * 1000;

export const readLetters = async (from: string, days: number) => {
  const { host, port, user, pass, mailbox } = config();

  const client = new ImapFlow({
    host,
    port,
    secure: port === 993,
    auth: { user, pass },
    logger: false,
    tls: { rejectUnauthorized: false },
  });

  await client.connect();

  try {
    const lock = await client.getMailboxLock(mailbox);

    try {
      const since = new Date(Date.now() - days * DAY);
      const uids = await client.search({ from, since }, { uid: true });

      if (!uids || uids.length === 0) return [];

      const letters: MailMessage[] = [];

      for await (const msg of client.fetch(
        uids.join(','),
        { source: true },
        { uid: true },
      )) {
        if (!msg.source) continue;

        const parsed = await simpleParser(msg.source);

        letters.push({
          uid: msg.uid,
          subject: parsed.subject ?? '',
          html: typeof parsed.html === 'string' ? parsed.html : '',
          text: parsed.text ?? '',
          date: (parsed.date ?? new Date()).toISOString(),
        });
      }

      return letters;
    } finally {
      lock.release();
    }
  } finally {
    await client.logout().catch(() => client.close());
  }
};
