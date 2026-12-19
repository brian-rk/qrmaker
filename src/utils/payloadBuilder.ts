import type { PayloadState, PayloadType } from '../types/qr';

function escapeWifi(val: string): string {
  return val.replace(/([\\;,:"])/g, '\\$1');
}

function formatIcalDate(datetimeLocal: string): string {
  if (!datetimeLocal) return '';
  const date = new Date(datetimeLocal);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    '00Z'
  );
}

export function buildQrPayload(type: PayloadType, state: PayloadState): string {
  switch (type) {
    case 'url': {
      const raw = state.url.url.trim();
      if (!raw) return 'https://quadrat.studio';
      if (!/^https?:\/\//i.test(raw) && !raw.includes('://')) {
        return `https://${raw}`;
      }
      return raw;
    }

    case 'wifi': {
      const { ssid, password, encryption, hidden } = state.wifi;
      const safeSsid = escapeWifi(ssid.trim() || 'StudioGuest');
      const safePass = encryption === 'nopass' ? '' : escapeWifi(password);
      const hiddenFlag = hidden ? 'H:true;' : '';
      return `WIFI:S:${safeSsid};T:${encryption};P:${safePass};${hiddenFlag};`;
    }

    case 'vcard': {
      const { firstName, lastName, organization, title, phone, email, website } = state.vcard;
      const fn = `${firstName} ${lastName}`.trim() || 'Alex Rivera';
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${lastName.trim()};${firstName.trim()};;;`,
        `FN:${fn}`,
      ];
      if (organization.trim()) lines.push(`ORG:${organization.trim()}`);
      if (title.trim()) lines.push(`TITLE:${title.trim()}`);
      if (phone.trim()) lines.push(`TEL;TYPE=CELL,VOICE:${phone.trim()}`);
      if (email.trim()) lines.push(`EMAIL:${email.trim()}`);
      if (website.trim()) lines.push(`URL:${website.trim()}`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }

    case 'whatsapp': {
      const cleanPhone = state.whatsapp.phone.replace(/[^\d]/g, '');
      const base = `https://wa.me/${cleanPhone || '255700000000'}`;
      const msg = state.whatsapp.message.trim();
      return msg ? `${base}?text=${encodeURIComponent(msg)}` : base;
    }

    case 'email': {
      const to = state.email.to.trim() || 'hello@studio.co';
      const params: string[] = [];
      if (state.email.subject.trim()) {
        params.push(`subject=${encodeURIComponent(state.email.subject.trim())}`);
      }
      if (state.email.body.trim()) {
        params.push(`body=${encodeURIComponent(state.email.body.trim())}`);
      }
      return params.length ? `mailto:${to}?${params.join('&')}` : `mailto:${to}`;
    }

    case 'sms': {
      const phone = state.sms.phone.trim() || '+255700000000';
      const msg = state.sms.message.trim();
      return `SMSTO:${phone}:${msg}`;
    }

    case 'event': {
      const { title, location, description, start, end } = state.event;
      const lines = ['BEGIN:VEVENT'];
      lines.push(`SUMMARY:${title.trim() || 'Design Review'}`);
      if (location.trim()) lines.push(`LOCATION:${location.trim()}`);
      if (description.trim()) lines.push(`DESCRIPTION:${description.trim()}`);
      const dtStart = formatIcalDate(start);
      const dtEnd = formatIcalDate(end);
      if (dtStart) lines.push(`DTSTART:${dtStart}`);
      if (dtEnd) lines.push(`DTEND:${dtEnd}`);
      lines.push('END:VEVENT');
      return lines.join('\n');
    }

    case 'geo': {
      const lat = state.geo.latitude.trim() || '-6.7924';
      const lng = state.geo.longitude.trim() || '39.2083';
      const label = state.geo.label.trim();
      if (label) {
        return `geo:${lat},${lng}?q=${lat},${lng}(${encodeURIComponent(label)})`;
      }
      return `geo:${lat},${lng}`;
    }

    case 'text': {
      return state.text.text.trim() || 'Precision QR Code by QUADRAT';
    }
  }
}

export function getPayloadSummary(type: PayloadType, state: PayloadState): string {
  switch (type) {
    case 'url':
      return state.url.url.trim() || 'https://quadrat.studio';
    case 'wifi':
      return `Wi-Fi: ${state.wifi.ssid || 'StudioGuest'}`;
    case 'vcard':
      return `${state.vcard.firstName} ${state.vcard.lastName}`.trim() || 'Contact Card';
    case 'whatsapp':
      return `WhatsApp: ${state.whatsapp.phone || '+255...'}`;
    case 'email':
      return `Email: ${state.email.to || 'hello@studio.co'}`;
    case 'sms':
      return `SMS: ${state.sms.phone || '+255...'}`;
    case 'event':
      return `Event: ${state.event.title || 'Design Review'}`;
    case 'geo':
      return state.geo.label || `${state.geo.latitude}, ${state.geo.longitude}`;
    case 'text':
      return state.text.text.slice(0, 42) || 'Plain text';
  }
}
