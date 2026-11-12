import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import type { Booking } from '../types';
import { formatDateSr, formatRangeSr } from '../lib/dates';

const ses = new SESClient({ region: process.env.AWS_REGION ?? 'eu-west-1' });

const fromEmail = process.env.SES_FROM_EMAIL ?? 'noreply@podinario.rs';
const ownerEmail = process.env.OWNER_EMAIL ?? '';
const siteUrl = process.env.SITE_URL ?? 'https://podinario.rs';
const adminUrl = process.env.ADMIN_URL ?? `${siteUrl}/admin/`;
const phone = process.env.CONTACT_PHONE ?? '+381 64 27 18 637';

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const layout = (heading: string, body: string): string => `<!doctype html>
<html lang="sr">
  <body style="margin:0;padding:0;background:#f8f4ea;font-family:Arial,Helvetica,sans-serif;color:#20241f;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f4ea;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fffdf8;border-radius:16px;overflow:hidden;border:1px solid #ece2d0;">
            <tr>
              <td style="background:#2f4736;color:#f8f4ea;padding:22px 28px;">
                <p style="margin:0;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#e7c795;">Podinario · Sokobanja</p>
                <h1 style="margin:8px 0 0;font-size:22px;font-weight:600;">${escapeHtml(heading)}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:26px 28px;font-size:15px;line-height:1.6;">
                ${body}
              </td>
            </tr>
            <tr>
              <td style="padding:18px 28px;border-top:1px solid #ece2d0;font-size:12px;color:#4b5148;">
                Podinario · Gavrila Principa 2, 18230 Sokobanja · <a href="tel:+381642718637" style="color:#2f4736;">${escapeHtml(phone)}</a><br />
                <a href="${escapeHtml(siteUrl)}" style="color:#2f4736;">${escapeHtml(siteUrl.replace('https://', ''))}</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

const detailsTable = (booking: Booking): string => `
  <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin:16px 0;">
    <tr><td style="padding:6px 0;color:#4b5148;width:130px;">Apartman</td><td style="padding:6px 0;font-weight:600;">${escapeHtml(booking.unitName)}</td></tr>
    <tr><td style="padding:6px 0;color:#4b5148;">Dolazak</td><td style="padding:6px 0;font-weight:600;">${formatDateSr(booking.checkIn)}</td></tr>
    <tr><td style="padding:6px 0;color:#4b5148;">Odlazak</td><td style="padding:6px 0;font-weight:600;">${formatDateSr(booking.checkOut)}</td></tr>
    <tr><td style="padding:6px 0;color:#4b5148;">Noći</td><td style="padding:6px 0;font-weight:600;">${booking.nightsCount}</td></tr>
    <tr><td style="padding:6px 0;color:#4b5148;">Gosti</td><td style="padding:6px 0;font-weight:600;">${booking.guests}</td></tr>
    <tr><td style="padding:6px 0;color:#4b5148;">Ukupno</td><td style="padding:6px 0;font-weight:600;">${booking.total} € <span style="font-weight:400;color:#4b5148;">(smeštaj)</span></td></tr>
    <tr><td style="padding:6px 0;color:#4b5148;">Referenca</td><td style="padding:6px 0;font-weight:600;font-family:monospace;">${escapeHtml(booking.id)}</td></tr>
  </table>`;

const guestBlock = (booking: Booking): string => `
  <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin:16px 0;">
    <tr><td style="padding:6px 0;color:#4b5148;width:130px;">Gost</td><td style="padding:6px 0;font-weight:600;">${escapeHtml(booking.name)}</td></tr>
    <tr><td style="padding:6px 0;color:#4b5148;">Email</td><td style="padding:6px 0;"><a href="mailto:${escapeHtml(booking.email)}" style="color:#2f4736;">${escapeHtml(booking.email)}</a></td></tr>
    <tr><td style="padding:6px 0;color:#4b5148;">Telefon</td><td style="padding:6px 0;"><a href="tel:${escapeHtml(booking.phone.replace(/\s/g, ''))}" style="color:#2f4736;">${escapeHtml(booking.phone)}</a></td></tr>
  </table>`;

const textFooter = `\n\nPodinario\nGavrila Principa 2, 18230 Sokobanja\n${phone}\n${siteUrl}`;

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

const send = async (payload: EmailPayload): Promise<void> => {
  const result = await ses.send(
    new SendEmailCommand({
      Source: `Podinario <${fromEmail}>`,
      Destination: { ToAddresses: [payload.to] },
      ReplyToAddresses: payload.replyTo
        ? [payload.replyTo]
        : [ownerEmail || fromEmail],
      Message: {
        Subject: { Data: payload.subject, Charset: 'UTF-8' },
        Body: {
          Html: { Data: payload.html, Charset: 'UTF-8' },
          Text: { Data: payload.text, Charset: 'UTF-8' },
        },
      },
    }),
  );
  console.log('email_sent', { to: payload.to, messageId: result.MessageId });
};

const safeSend = async (payload: EmailPayload, label: string): Promise<void> => {
  try {
    await send(payload);
  } catch (error) {
    console.error('email_send_failed', { label, to: payload.to, error });
  }
};

export const sendOwnerNewRequest = async (booking: Booking): Promise<void> => {
  if (!ownerEmail) {
    console.warn('owner_email_missing');
    return;
  }

  const body = `
    <p style="margin:0 0 12px;">Novi zahtev za rezervaciju je stigao sa sajta.</p>
    ${detailsTable(booking)}
    ${guestBlock(booking)}
    ${booking.message ? `<p style="margin:16px 0 6px;color:#4b5148;">Poruka gosta</p><blockquote style="margin:0;padding:12px 16px;background:#f8f4ea;border-left:3px solid #c79a5b;white-space:pre-wrap;">${escapeHtml(booking.message)}</blockquote>` : ''}
    <p style="margin:22px 0 0;">
      <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background:#2f4736;color:#fffdf8;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:600;">Otvori admin</a>
    </p>
    <p style="margin:14px 0 0;font-size:13px;color:#4b5148;">Datumi se blokiraju tek kada zahtev potvrdite u admin panelu.</p>`;

  const text = `Novi zahtev za rezervaciju\n\n${booking.unitName}\n${formatRangeSr(booking.checkIn, booking.checkOut)}\n${booking.nightsCount} noći · ${booking.guests} gostiju\nUkupno: ${booking.total} €\nReferenca: ${booking.id}\n\nGost: ${booking.name}\nEmail: ${booking.email}\nTelefon: ${booking.phone}\n${booking.message ? `\nPoruka: ${booking.message}\n` : ''}\nAdmin: ${adminUrl}${textFooter}`;

  await safeSend(
    {
      to: ownerEmail,
      subject: `Novi zahtev · ${booking.unitName} · ${booking.checkIn} → ${booking.checkOut} · ${booking.name}`,
      html: layout('Novi zahtev za rezervaciju', body),
      text,
      replyTo: booking.email,
    },
    'owner_new_request',
  );
};

export const sendGuestRequestReceived = async (booking: Booking): Promise<void> => {
  const body = `
    <p style="margin:0 0 12px;">Hvala, ${escapeHtml(booking.name.split(' ')[0])}. Vaš zahtev je zaveden.</p>
    <p style="margin:0 0 12px;"><strong>Datumi još nisu potvrđeni.</strong> Javljamo se čim proverimo dostupnost, obično u roku od jednog dana.</p>
    ${detailsTable(booking)}
    <p style="margin:16px 0 0;font-size:13px;color:#4b5148;">Cena se odnosi na smeštaj. Eventualne doplate i boravišnu taksu potvrđujemo u odgovoru.</p>
    <p style="margin:12px 0 0;font-size:13px;color:#4b5148;">Prijava je od 13:30 do 23:30, odjava od 10:00 do 11:00. Plaćanje u objektu je gotovinom.</p>
    <p style="margin:16px 0 0;">Ako nešto promenite, odgovorite na ovaj email ili pozovite ${escapeHtml(phone)}.</p>`;

  const text = `Hvala, ${booking.name}.\n\nVaš zahtev je zaveden, ali datumi još nisu potvrđeni. Javljamo se čim proverimo dostupnost.\n\n${booking.unitName}\n${formatRangeSr(booking.checkIn, booking.checkOut)}\n${booking.nightsCount} noći · ${booking.guests} gostiju\nUkupno: ${booking.total} €\nReferenca: ${booking.id}\n\nPrijava: 13:30–23:30, odjava: 10:00–11:00. Plaćanje gotovinom.${textFooter}`;

  await safeSend(
    {
      to: booking.email,
      subject: `Zahtev primljen — ${booking.unitName}, ${formatRangeSr(booking.checkIn, booking.checkOut)}`,
      html: layout('Zahtev je primljen', body),
      text,
    },
    'guest_received',
  );
};

export const sendGuestConfirmed = async (booking: Booking): Promise<void> => {
  const body = `
    <p style="margin:0 0 12px;">Dobri vesti — vaš boravak u ${escapeHtml(booking.unitName)} je <strong>potvrđen</strong>.</p>
    ${detailsTable(booking)}
    <p style="margin:16px 0 0;">Adresa: Gavrila Principa 2, Sokobanja. Parking je u dvorištu.</p>
    <p style="margin:12px 0 0;"><strong>Prijava:</strong> 13:30–23:30 · <strong>odjava:</strong> 10:00–11:00. Javite nam okvirno vreme dolaska.</p>
    <p style="margin:12px 0 0;"><strong>Plaćanje:</strong> gotovina. Za sva pitanja pozovite ${escapeHtml(phone)} ili odgovorite na ovaj email.</p>`;

  const text = `Vaš boravak je potvrđen.\n\n${booking.unitName}\n${formatRangeSr(booking.checkIn, booking.checkOut)}\n${booking.nightsCount} noći · ${booking.guests} gostiju\nUkupno: ${booking.total} €\nReferenca: ${booking.id}\n\nAdresa: Gavrila Principa 2, Sokobanja. Parking je u dvorištu.\nPrijava: 13:30–23:30, odjava: 10:00–11:00. Javite okvirno vreme dolaska.\nPlaćanje: gotovina.\n${phone}${textFooter}`;

  await safeSend(
    {
      to: booking.email,
      subject: `Rezervacija potvrđena — ${booking.unitName}, ${formatRangeSr(booking.checkIn, booking.checkOut)}`,
      html: layout('Rezervacija je potvrđena', body),
      text,
    },
    'guest_confirmed',
  );
};

export const sendGuestDeclined = async (booking: Booking, reason: string): Promise<void> => {
  const body = `
    <p style="margin:0 0 12px;">Nažalost, traženi termini za ${escapeHtml(booking.unitName)} nisu slobodni.</p>
    ${detailsTable(booking)}
    ${reason ? `<p style="margin:16px 0 0;"><strong>Napomena:</strong> ${escapeHtml(reason)}</p>` : ''}
    <p style="margin:16px 0 0;">Ako želite, pošaljite nam drugi period ili nas pozovite na ${escapeHtml(phone)} — rado ćemo proveriti slobodne termine.</p>`;

  const text = `Nažalost, traženi termini za ${booking.unitName} nisu slobodni.\n\n${formatRangeSr(booking.checkIn, booking.checkOut)}\nReferenca: ${booking.id}\n${reason ? `\nNapomena: ${reason}\n` : ''}\nPošaljite nam drugi period ili pozovite ${phone}.${textFooter}`;

  await safeSend(
    {
      to: booking.email,
      subject: `Termin nije slobodan — ${booking.unitName}`,
      html: layout('Termin nije slobodan', body),
      text,
    },
    'guest_declined',
  );
};

export const sendGuestCancelled = async (booking: Booking): Promise<void> => {
  const body = `
    <p style="margin:0 0 12px;">Rezervacija za ${escapeHtml(booking.unitName)} je otkazana.</p>
    ${detailsTable(booking)}
    <p style="margin:16px 0 0;">Ako je ovo greška ili želite novi termin, pozovite ${escapeHtml(phone)}.</p>`;

  const text = `Rezervacija za ${booking.unitName} je otkazana.\n\n${formatRangeSr(booking.checkIn, booking.checkOut)}\nReferenca: ${booking.id}\n\nZa novi termin pozovite ${phone}.${textFooter}`;

  await safeSend(
    {
      to: booking.email,
      subject: `Rezervacija otkazana — ${booking.unitName}`,
      html: layout('Rezervacija je otkazana', body),
      text,
    },
    'guest_cancelled',
  );
};
