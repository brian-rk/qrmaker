export type PayloadType =
  | 'url'
  | 'wifi'
  | 'vcard'
  | 'whatsapp'
  | 'email'
  | 'sms'
  | 'event'
  | 'geo'
  | 'text';

export interface UrlPayload {
  url: string;
}

export interface WifiPayload {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
}

export interface VCardPayload {
  firstName: string;
  lastName: string;
  organization: string;
  title: string;
  phone: string;
  email: string;
  website: string;
}

export interface WhatsappPayload {
  phone: string;
  message: string;
}

export interface EmailPayload {
  to: string;
  subject: string;
  body: string;
}

export interface SmsPayload {
  phone: string;
  message: string;
}

export interface EventPayload {
  title: string;
  location: string;
  description: string;
  start: string; // datetime-local string
  end: string;
}

export interface GeoPayload {
  latitude: string;
  longitude: string;
  label: string;
}

export interface TextPayload {
  text: string;
}

export interface PayloadState {
  url: UrlPayload;
  wifi: WifiPayload;
  vcard: VCardPayload;
  whatsapp: WhatsappPayload;
  email: EmailPayload;
  sms: SmsPayload;
  event: EventPayload;
  geo: GeoPayload;
  text: TextPayload;
}

export type DotStyle =
  | 'square'
  | 'dots'
  | 'rounded'
  | 'extra-rounded'
  | 'classy'
  | 'classy-rounded';

export type CornerSquareStyle = 'square' | 'dot' | 'extra-rounded';
export type CornerDotStyle = 'square' | 'dot';
export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export type FrameStyle =
  | 'none'
  | 'card'
  | 'ribbon-bottom'
  | 'ribbon-top'
  | 'brackets'
  | 'ticket';

export interface QrConfig {
  payloadType: PayloadType;
  payload: PayloadState;
  // Pattern & shape
  dotStyle: DotStyle;
  cornerSquareStyle: CornerSquareStyle;
  cornerDotStyle: CornerDotStyle;
  // Colors
  fgColor: string;
  useGradient: boolean;
  gradientType: 'linear' | 'radial';
  gradientColor2: string;
  gradientRotation: number; // degrees 0-360
  bgColor: string;
  transparentBg: boolean;
  customEyeColors: boolean;
  eyeOuterColor: string;
  eyeInnerColor: string;
  // Frame & CTA
  frameStyle: FrameStyle;
  frameText: string;
  frameColor: string;
  frameTextColor: string;
  // Logo
  logoDataUrl: string | null;
  logoPresetId: string | null;
  logoSize: number; // 0.15 - 0.40
  logoMargin: number; // 0 - 16
  hideBgDots: boolean;
  // Technical
  ecc: ErrorCorrectionLevel;
  margin: number; // 0 - 40
  exportSize: 512 | 1024 | 2048 | 4096;
}

export interface ScannabilityCheck {
  id: string;
  label: string;
  status: 'pass' | 'caution' | 'fail';
  detail: string;
}

export interface ScannabilityReport {
  score: number;
  grade: 'Excellent' | 'Caution' | 'High Risk';
  contrastRatio: number;
  isInverted: boolean;
  payloadBytes: number;
  checks: ScannabilityCheck[];
}

export interface HistoryItem {
  id: string;
  name: string;
  createdAt: number;
  payloadPreview: string;
  config: QrConfig;
}

export interface TemplatePreset {
  id: string;
  name: string;
  category: string;
  description: string;
  config: Partial<QrConfig>;
}
