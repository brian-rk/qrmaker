import React, { useState } from 'react';
import {
  LinkSimple,
  WifiHigh,
  AddressBook,
  WhatsappLogo,
  EnvelopeSimple,
  ChatText,
  CalendarBlank,
  MapPin,
  TextAlignLeft,
  Code,
  CaretDown,
  CaretUp,
  Copy,
  Check,
} from '@phosphor-icons/react';
import type { PayloadState, PayloadType } from '../types/qr';

interface PayloadEditorProps {
  payloadType: PayloadType;
  payload: PayloadState;
  rawPayload: string;
  onTypeChange: (type: PayloadType) => void;
  onPayloadChange: <K extends PayloadType>(type: K, next: Partial<PayloadState[K]>) => void;
}

const PAYLOAD_TYPES: { id: PayloadType; label: string; icon: React.ComponentType<{ size?: number; weight?: 'regular' | 'bold' | 'duotone' }> }[] = [
  { id: 'url', label: 'URL', icon: LinkSimple },
  { id: 'wifi', label: 'Wi-Fi', icon: WifiHigh },
  { id: 'vcard', label: 'Contact', icon: AddressBook },
  { id: 'whatsapp', label: 'WhatsApp', icon: WhatsappLogo },
  { id: 'email', label: 'Email', icon: EnvelopeSimple },
  { id: 'sms', label: 'SMS', icon: ChatText },
  { id: 'event', label: 'Event', icon: CalendarBlank },
  { id: 'geo', label: 'Location', icon: MapPin },
  { id: 'text', label: 'Text', icon: TextAlignLeft },
];

const inputClass =
  'w-full rounded-lg border border-[#D4DAE3] bg-[#FBFCFD] px-3.5 py-2.5 text-sm text-[#11141A] placeholder:text-[#7C8698] focus:border-[#1B4DFF] focus:outline-none focus:ring-2 focus:ring-[#1B4DFF]/15 transition-colors';

const labelClass = 'block text-xs font-semibold text-[#363E4D] mb-1.5 tracking-tight';

export const PayloadEditor: React.FC<PayloadEditorProps> = ({
  payloadType,
  payload,
  rawPayload,
  onTypeChange,
  onPayloadChange,
}) => {
  const [showRaw, setShowRaw] = useState(false);
  const [copiedRaw, setCopiedRaw] = useState(false);

  const handleCopyRaw = async () => {
    try {
      await navigator.clipboard.writeText(rawPayload);
      setCopiedRaw(true);
      setTimeout(() => setCopiedRaw(false), 1600);
    } catch {
      // ignore clipboard denial
    }
  };

  return (
    <div className="space-y-5">
      {/* Payload type selector */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-[#525B6A]">Content Type</span>
          <span className="font-mono text-[11px] text-[#7C8698]">{new TextEncoder().encode(rawPayload).length} bytes</span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
          {PAYLOAD_TYPES.map(({ id, label, icon: Icon }) => {
            const active = payloadType === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTypeChange(id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer active:scale-[0.98] ${
                  active
                    ? 'bg-[#1B4DFF] text-[#FBFCFD] shadow-sm shadow-[#1B4DFF]/20'
                    : 'bg-[#F0F2F6] text-[#363E4D] hover:bg-[#E4E8F0]'
                }`}
              >
                <Icon size={15} weight={active ? 'bold' : 'regular'} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active payload form */}
      <div className="pt-1 space-y-4">
        {payloadType === 'url' && (
          <div>
            <label htmlFor="qr-url" className={labelClass}>
              Destination URL
            </label>
            <input
              id="qr-url"
              type="url"
              value={payload.url.url}
              onChange={(e) => onPayloadChange('url', { url: e.target.value })}
              placeholder="https://yourwebsite.com/menu"
              className={inputClass}
            />
            <p className="mt-1.5 text-xs text-[#646F82]">
              Shorter URLs produce fewer modules and scan noticeably faster from a distance.
            </p>
          </div>
        )}

        {payloadType === 'wifi' && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="wifi-ssid" className={labelClass}>
                  Network Name (SSID)
                </label>
                <input
                  id="wifi-ssid"
                  type="text"
                  value={payload.wifi.ssid}
                  onChange={(e) => onPayloadChange('wifi', { ssid: e.target.value })}
                  placeholder="Studio_Guest_5G"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="wifi-enc" className={labelClass}>
                  Security Protocol
                </label>
                <select
                  id="wifi-enc"
                  value={payload.wifi.encryption}
                  onChange={(e) =>
                    onPayloadChange('wifi', { encryption: e.target.value as 'WPA' | 'WEP' | 'nopass' })
                  }
                  className={inputClass}
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP (Legacy)</option>
                  <option value="nopass">Open (No Password)</option>
                </select>
              </div>
            </div>
            {payload.wifi.encryption !== 'nopass' && (
              <div>
                <label htmlFor="wifi-pass" className={labelClass}>
                  Password
                </label>
                <input
                  id="wifi-pass"
                  type="text"
                  value={payload.wifi.password}
                  onChange={(e) => onPayloadChange('wifi', { password: e.target.value })}
                  placeholder="Enter network password"
                  className={inputClass}
                />
              </div>
            )}
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#363E4D] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={payload.wifi.hidden}
                onChange={(e) => onPayloadChange('wifi', { hidden: e.target.checked })}
                className="h-4 w-4 rounded border-[#CBD2DD] accent-[#1B4DFF]"
              />
              Hidden SSID network
            </label>
          </div>
        )}

        {payloadType === 'vcard' && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="vc-first" className={labelClass}>
                  First Name
                </label>
                <input
                  id="vc-first"
                  type="text"
                  value={payload.vcard.firstName}
                  onChange={(e) => onPayloadChange('vcard', { firstName: e.target.value })}
                  placeholder="Amina"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="vc-last" className={labelClass}>
                  Last Name
                </label>
                <input
                  id="vc-last"
                  type="text"
                  value={payload.vcard.lastName}
                  onChange={(e) => onPayloadChange('vcard', { lastName: e.target.value })}
                  placeholder="Hassan"
                  className={inputClass}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="vc-org" className={labelClass}>
                  Company / Organization
                </label>
                <input
                  id="vc-org"
                  type="text"
                  value={payload.vcard.organization}
                  onChange={(e) => onPayloadChange('vcard', { organization: e.target.value })}
                  placeholder="Kili Design Studio"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="vc-title" className={labelClass}>
                  Role / Title
                </label>
                <input
                  id="vc-title"
                  type="text"
                  value={payload.vcard.title}
                  onChange={(e) => onPayloadChange('vcard', { title: e.target.value })}
                  placeholder="Lead Designer"
                  className={inputClass}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="vc-phone" className={labelClass}>
                  Mobile Phone
                </label>
                <input
                  id="vc-phone"
                  type="tel"
                  value={payload.vcard.phone}
                  onChange={(e) => onPayloadChange('vcard', { phone: e.target.value })}
                  placeholder="+255 712 000 123"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="vc-email" className={labelClass}>
                  Email Address
                </label>
                <input
                  id="vc-email"
                  type="email"
                  value={payload.vcard.email}
                  onChange={(e) => onPayloadChange('vcard', { email: e.target.value })}
                  placeholder="amina@studio.co.tz"
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label htmlFor="vc-web" className={labelClass}>
                Website
              </label>
              <input
                id="vc-web"
                type="url"
                value={payload.vcard.website}
                onChange={(e) => onPayloadChange('vcard', { website: e.target.value })}
                placeholder="https://studio.co.tz"
                className={inputClass}
              />
            </div>
          </div>
        )}

        {payloadType === 'whatsapp' && (
          <div className="space-y-3.5">
            <div>
              <label htmlFor="wa-phone" className={labelClass}>
                WhatsApp Number (with country code, no +)
              </label>
              <input
                id="wa-phone"
                type="tel"
                value={payload.whatsapp.phone}
                onChange={(e) => onPayloadChange('whatsapp', { phone: e.target.value })}
                placeholder="255712000123"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="wa-msg" className={labelClass}>
                Pre-filled Message
              </label>
              <textarea
                id="wa-msg"
                rows={3}
                value={payload.whatsapp.message}
                onChange={(e) => onPayloadChange('whatsapp', { message: e.target.value })}
                placeholder="Hello, I would like to inquire about..."
                className={inputClass}
              />
            </div>
          </div>
        )}

        {payloadType === 'email' && (
          <div className="space-y-3.5">
            <div>
              <label htmlFor="em-to" className={labelClass}>
                Recipient Email
              </label>
              <input
                id="em-to"
                type="email"
                value={payload.email.to}
                onChange={(e) => onPayloadChange('email', { to: e.target.value })}
                placeholder="hello@studio.co"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="em-sub" className={labelClass}>
                Subject Line
              </label>
              <input
                id="em-sub"
                type="text"
                value={payload.email.subject}
                onChange={(e) => onPayloadChange('email', { subject: e.target.value })}
                placeholder="Project Inquiry"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="em-body" className={labelClass}>
                Message Body
              </label>
              <textarea
                id="em-body"
                rows={3}
                value={payload.email.body}
                onChange={(e) => onPayloadChange('email', { body: e.target.value })}
                placeholder="Write a default email message..."
                className={inputClass}
              />
            </div>
          </div>
        )}

        {payloadType === 'sms' && (
          <div className="space-y-3.5">
            <div>
              <label htmlFor="sms-phone" className={labelClass}>
                Phone Number (International Format)
              </label>
              <input
                id="sms-phone"
                type="tel"
                value={payload.sms.phone}
                onChange={(e) => onPayloadChange('sms', { phone: e.target.value })}
                placeholder="+255712000123"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="sms-msg" className={labelClass}>
                SMS Message
              </label>
              <textarea
                id="sms-msg"
                rows={3}
                value={payload.sms.message}
                onChange={(e) => onPayloadChange('sms', { message: e.target.value })}
                placeholder="Message text..."
                className={inputClass}
              />
            </div>
          </div>
        )}

        {payloadType === 'event' && (
          <div className="space-y-3.5">
            <div>
              <label htmlFor="ev-title" className={labelClass}>
                Event Title
              </label>
              <input
                id="ev-title"
                type="text"
                value={payload.event.title}
                onChange={(e) => onPayloadChange('event', { title: e.target.value })}
                placeholder="Product Launch Keynote"
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="ev-start" className={labelClass}>
                  Start Date & Time
                </label>
                <input
                  id="ev-start"
                  type="datetime-local"
                  value={payload.event.start}
                  onChange={(e) => onPayloadChange('event', { start: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ev-end" className={labelClass}>
                  End Date & Time
                </label>
                <input
                  id="ev-end"
                  type="datetime-local"
                  value={payload.event.end}
                  onChange={(e) => onPayloadChange('event', { end: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label htmlFor="ev-loc" className={labelClass}>
                Location
              </label>
              <input
                id="ev-loc"
                type="text"
                value={payload.event.location}
                onChange={(e) => onPayloadChange('event', { location: e.target.value })}
                placeholder="Venue or Conference Room"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="ev-desc" className={labelClass}>
                Description
              </label>
              <textarea
                id="ev-desc"
                rows={2}
                value={payload.event.description}
                onChange={(e) => onPayloadChange('event', { description: e.target.value })}
                placeholder="Brief agenda or notes..."
                className={inputClass}
              />
            </div>
          </div>
        )}

        {payloadType === 'geo' && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="geo-lat" className={labelClass}>
                  Latitude
                </label>
                <input
                  id="geo-lat"
                  type="text"
                  value={payload.geo.latitude}
                  onChange={(e) => onPayloadChange('geo', { latitude: e.target.value })}
                  placeholder="-6.7924"
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label htmlFor="geo-lng" className={labelClass}>
                  Longitude
                </label>
                <input
                  id="geo-lng"
                  type="text"
                  value={payload.geo.longitude}
                  onChange={(e) => onPayloadChange('geo', { longitude: e.target.value })}
                  placeholder="39.2083"
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>
            <div>
              <label htmlFor="geo-label" className={labelClass}>
                Pin Label (Optional)
              </label>
              <input
                id="geo-label"
                type="text"
                value={payload.geo.label}
                onChange={(e) => onPayloadChange('geo', { label: e.target.value })}
                placeholder="Studio Headquarters"
                className={inputClass}
              />
            </div>
          </div>
        )}

        {payloadType === 'text' && (
          <div>
            <label htmlFor="qr-text" className={labelClass}>
              Plain Text Content
            </label>
            <textarea
              id="qr-text"
              rows={4}
              value={payload.text.text}
              onChange={(e) => onPayloadChange('text', { text: e.target.value })}
              placeholder="Enter any text, serial code, or note..."
              className={inputClass}
            />
          </div>
        )}
      </div>

      {/* Collapsible raw encoded payload inspector */}
      <div className="border-t border-[#E6EAF0] pt-3">
        <button
          type="button"
          onClick={() => setShowRaw((s) => !s)}
          className="flex items-center justify-between w-full text-xs font-medium text-[#525B6A] hover:text-[#11141A] cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <Code size={14} />
            Inspect Encoded Payload String
          </span>
          {showRaw ? <CaretUp size={14} /> : <CaretDown size={14} />}
        </button>

        {showRaw && (
          <div className="mt-2.5 rounded-lg bg-[#11141A] p-3 text-[#E4E8F0]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#8F9BB0]">
                ISO/IEC 18004 Payload
              </span>
              <button
                type="button"
                onClick={handleCopyRaw}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#93B4FF] hover:text-white cursor-pointer"
              >
                {copiedRaw ? <Check size={12} /> : <Copy size={12} />}
                {copiedRaw ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="font-mono text-xs whitespace-pre-wrap break-all leading-relaxed text-[#F1F5F9]">
              {rawPayload}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
