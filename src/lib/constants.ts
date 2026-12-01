export const SITE = {
  title: "Alkindi & Jilan",
  description:
    "Undangan pernikahan Alkindi Abdillah Kahfi dan Jilan Adysta Leonika Fauzy, 13 Desember 2026, Denpasar, Bali.",
  audioSrc: "/bg_music.mp3",
} as const;

export const COUPLE = {
  groom: {
    fullName: "Alkindi Abdillah Kahfi",
    nickname: "Alkindi",
    initial: "A",
    lineage: "Putra kedua dari Bapak Suparmin dan Ibu Rida Farida",
  },
  bride: {
    fullName: "Jilan Adysta Leonika Fauzy",
    nickname: "Jilan",
    initial: "J",
    lineage: "Putri pertama dari Bapak Ahmad Fauzi dan Ibu Nofi Susanti",
  },
} as const;

export const EVENT = {
  startsAtIso: "2026-12-13T09:00:00+08:00",
  timeZoneLabel: "WITA",
  displayDate: "Minggu, 13 Desember 2026",
  displayTime: "09:00 - 11:30 WITA",
  durationHours: 4,
  venue: {
    address:
      "Jl. Nusa Kambangan No.162, Dauh Puri Kauh, Kec. Denpasar Bar., Kota Denpasar, Bali 80113",
    city: "Denpasar, Bali",
    mapsShortUrl: "https://maps.app.goo.gl/2g1VYmcgkypDsJey8",
  },
} as const;

export const EVENT_STARTS_AT_MS = new Date(EVENT.startsAtIso).getTime();

export const QURAN_VERSE = {
  reference: "QS. Ar-Rum: 21",
  arabic:
    "وَمِنْ اٰيٰتِهٖٓ اَنْ خَلَقَ لَكُمْ مِّنْ اَنْفُسِكُمْ اَزْوَاجًا لِّتَسْكُنُوْٓا اِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَّوَدَّةً وَّرَحْمَةً ۗاِنَّ فِيْ ذٰلِكَ لَاٰيٰتٍ لِّقَوْمٍ يَّتَفَكَّرُوْنَ",
  translation:
    "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.",
} as const;

export const NUPTIAL_PRAYER = {
  arabic: "بَارَكَ اللَّهُ لَكَ وَبَارَكَ عَلَيْكَ وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ",
  transliteration:
    "Baarokallaahu laka wabaaroka 'alaika wajama'a bainakumaa fii khoirin.",
  translation:
    "Semoga Allah memberkahimu di waktu bahagia dan memberkahimu di waktu susah, dan semoga Allah menyatukan kalian berdua dalam kebaikan.",
} as const;

export const GIFT = {
  intro:
    "Tanpa mengurangi rasa hormat, bagi Anda yang ingin memberikan hadiah pernikahan, dapat menyalurkannya melalui rekening berikut.",
  bank: "BCA",
  accountNumber: "0403533359",
  accountHolder: "Alkindi Abdillah Kahfi",
} as const;

export type AttendanceStatus = "hadir" | "tidak_hadir";

export interface CommentItem {
  id: number;
  senderName: string;
  attendance: AttendanceStatus;
  message: string;
  orderIndex: number;
  createdAt: string;
}

export const GUESTBOOK = {
  pageSize: 12,
  maxNameLength: 60,
  maxMessageLength: 500,
} as const;

export const RATE_LIMIT = {
  comments: { maxAttempts: 4, windowSeconds: 600, blockSeconds: 600 },
  login: { maxFailures: 5, windowSeconds: 900, blockSeconds: 900 },
} as const;

export const FONT_PRESETS = {
  PRESET_A: {
    display: "'Cinzel', serif",
    editorial: "'Cormorant Garamond', serif",
  },
  PRESET_B: {
    display: "'Syne', sans-serif",
    editorial: "'Cormorant Garamond', serif",
  },
} as const;

export type FontPresetKey = keyof typeof FONT_PRESETS;

export const ACTIVE_FONT_PRESET: FontPresetKey = "PRESET_A";

export function buildGoogleCalendarUrl(): string {
  const start = new Date(EVENT.startsAtIso);
  const end = new Date(start.getTime() + EVENT.durationHours * 3_600_000);
  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Pernikahan ${COUPLE.groom.nickname} & ${COUPLE.bride.nickname}`,
    dates: `${fmt(start)}/${fmt(end)}`,
    details: `${COUPLE.groom.fullName} dan ${COUPLE.bride.fullName}`,
    location: EVENT.venue.address,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
