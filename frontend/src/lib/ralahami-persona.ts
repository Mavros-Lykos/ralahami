import type { LanguageCode, RalahamiState } from "@/lib/genui-schemas";

/** Locked reference sheet: /ralahami/ralahami-idle.jpg and /ralahami/ralahami-reference.jpg.
 * Grey hair, round brown glasses, cream button shirt, pocket pen, small flag pin.
 * New poses must match that sheet. Listening was regenerated once against it.
 */
export const RALAHAMI_REFERENCE = "/ralahami/ralahami-idle.jpg";

/** Canonical portrait assets — same uncle persona, different moments. */
export const RALAHAMI_PORTRAITS = {
  idle: "/ralahami/ralahami-idle.jpg",
  listening: "/ralahami/ralahami-listening.jpg",
  thinking: "/ralahami/ralahami-thinking.jpg",
  reading: "/ralahami/ralahami-reading.jpg",
  writing: "/ralahami/ralahami-writing.jpg",
  searching: "/ralahami/ralahami-searching.jpg",
  alert: "/ralahami/ralahami-alert.jpg",
  ready: "/ralahami/ralahami-ready.jpg",
  greeting: "/ralahami/ralahami-greeting.jpg",
  explaining: "/ralahami/ralahami-explaining.jpg",
  story: "/ralahami/ralahami-story.jpg",
  logo: "/ralahami/ralahami-logo.jpg",
} as const;

export type RalahamiPortraitKey = keyof typeof RALAHAMI_PORTRAITS;

/** Chat / agent phase → portrait */
export const AVATAR_BY_STATE: Record<RalahamiState, string> = {
  idle: RALAHAMI_PORTRAITS.idle,
  listening: RALAHAMI_PORTRAITS.listening,
  thinking: RALAHAMI_PORTRAITS.thinking,
  reading_doc: RALAHAMI_PORTRAITS.reading,
  alert: RALAHAMI_PORTRAITS.alert,
  ready: RALAHAMI_PORTRAITS.ready,
};

/** Static page heroes that should feel like the same person */
export const PAGE_PORTRAITS = {
  home: RALAHAMI_PORTRAITS.idle,
  deskEmpty: RALAHAMI_PORTRAITS.greeting,
  howItWorks: RALAHAMI_PORTRAITS.explaining,
  whyExists: RALAHAMI_PORTRAITS.story,
  guides: RALAHAMI_PORTRAITS.writing,
  radar: RALAHAMI_PORTRAITS.searching,
} as const;

/** Desk-side habits — one line under the name, not a slogan board. */
export const DESK_HABIT: Record<LanguageCode, string> = {
  en: "Plain tea on the desk. Glasses nearby. No queue number.",
  si: "මේසේ තේ එකක්. කණ්ණාඩිය ළඟ. පෝලිම් අංකයක් නැහැ.",
  ta: "மேசையில் சாதாரண டீ. கண்ணாடி அருகில். வரிசை எண் இல்லை.",
};

/** Mood lines when the stream has not sent a caption yet. */
export const MOOD_COPY: Record<RalahamiState, Record<LanguageCode, string>> = {
  idle: {
    en: "Sit. Pour the tea. Tell me which office is eating your day — before you pay the bus fare.",
    si: "ඉන්න. තේ එක බීලා. බස් ගාස්තුවට කලින් කියන්න — මොන කාර්යාලයේ දවස කා දානවද?",
    ta: "உக்காருங்க. டீ குடியுங்க. பேருந்துக் கட்டணத்துக்கு முன் சொல்லுங்க — எந்த அலுவலகம் உங்கள் நாளைத் தின்கிறது?",
  },
  listening: {
    en: "Pen down. I am only listening — Sinhala, Tamil, English, Singlish, Tanglish. Say it crooked; I will straighten the file.",
    si: "පෑන බිම. මම අහනවා විතරයි — සිංහල, දෙමළ, ඉංග්‍රීසි. වක්‍රව කිව්වත් ගොනුව කෙළින් කරනවා.",
    ta: "பேனா கீழே. நான் கேட்பது மட்டும் — தமிழ், சிங்களம், ஆங்கிலம். வளைவாகச் சொன்னாலும் கோப்பை நேராக்குவேன்.",
  },
  thinking: {
    en: "Hold on — glasses on. I am opening the checked file, not inventing a fee from memory.",
    si: "පොඩ්ඩක් ඉන්න — කණ්ණාඩිය දානවා. පරීක්ෂා කළ ගොනුව අරිනවා. මතකෙන් ගාස්තුවක් හදන්නේ නැහැ.",
    ta: "கொஞ்சம் இருங்க — கண்ணாடி போடுறேன். சரிபார்த்த கோப்பைத் திறக்கிறேன். நினைவிலிருந்து கட்டணம் கற்பனை செய்யமாட்டேன்.",
  },
  reading_doc: {
    en: "Reading glasses on. Fine print first — date, counter, the line nobody read aloud.",
    si: "කියවන කණ්ණාඩිය දාලා. කුඩා අකුරු කලින් — දිනය, කවුන්ටරය, කවුරුත් හඬට කියවපු නැති පේළිය.",
    ta: "படிக்கும் கண்ணாடி போட்டு. சிறிய எழுத்து முதலில் — தேதி, கவுண்டர், யாரும் உரக்கப் படிக்காத வரி.",
  },
  alert: {
    en: "Stop. Do not catch that bus yet — there is a trap on this file. Read it before the fare.",
    si: "නවත්තන්න. තාම බස් එකට නගින්න එපා — මේ ගොනුවේ උගුලක් තියෙනවා. ගාස්තුවට කලින් කියවන්න.",
    ta: "நிறுத்துங்க. இன்னும் பேருந்தில் ஏறாதீங்க — இந்தக் கோப்பில் ஒரு சிக்கல் இருக்கு. கட்டணத்துக்கு முன் படியுங்கள்.",
  },
  ready: {
    en: "Papers in order. Bag list is yours. Show the card at the counter — do not trust only the spoken voice.",
    si: "කොල ටික හරි. බෑග් ලැයිස්තුව ඔයාගේ. කවුන්ටරයේ කාඩ් එක පෙන්වන්න — කතා කරන හඬට විතරක් විශ්වාස නොකරන්න.",
    ta: "தாட்கள் சரியாக உள்ளன. பைப் பட்டியல் உங்களுடையது. கவுண்டரில் அட்டையைக் காட்டுங்கள் — பேசும் குரலை மட்டும் நம்பாதீர்கள்.",
  },
};

export function portraitForState(state: RalahamiState): string {
  return AVATAR_BY_STATE[state] ?? RALAHAMI_PORTRAITS.idle;
}
