"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { LanguageCode } from "@/lib/genui-schemas";

type Copy = {
  nav: { home: string; ask: string; radar: string; guides: string };
  footer: { blurb: string; updated: string; about: string; privacy: string; terms: string; access: string; ask: string; radar: string; guides: string; mods: string };
  home: { h1: string; p: string; cta: string; list: string; asks: string[]; note: string };
  about: { kicker: string; h1: string; body: string[] };
  privacy: { kicker: string; h1: string; date: string; sections: { h: string; p: string }[] };
  terms: { kicker: string; h1: string; date: string; sections: { h: string; p: string }[] };
  access: { kicker: string; h1: string; body: string[] };
  desk: { greet: string; message: string; newChat: string; sources: string; writing: string };
  stamps: { audited: string; search: string; citizen: string; unknown: string };
  cards: {
    inFile: string;
    notCitizen: string;
    doNotTravel: string;
    auditedJourney: string;
    searchDraft: string;
    citizenJourney: string;
    notAudited: string;
    auditedLinks: string;
    confirmLinks: string;
    savePass: string;
    savedPass: string;
    stillWorking: string;
    confirmed: string;
    viewSummary: string;
    hideSummary: string;
    trapTitle: string;
  };
};

const copy: Record<LanguageCode, Copy> = {
  en: {
    nav: { home: "Home", ask: "Ask", radar: "Radar", guides: "Guides" },
    footer: {
      blurb: "An independent desk for Sri Lankan government errands. Not a service of the Government of Sri Lanka.",
      updated: "Updated 7 December 2026",
      about: "About", privacy: "Privacy", terms: "Terms", access: "Accessibility",
      ask: "Message Ralahami", radar: "Radar", guides: "Guides", mods: "Moderators",
    },
    home: {
      h1: "Ralahami",
      p: "For government offices in Sri Lanka.",
      cta: "Continue",
      list: "People usually start with",
      asks: ["A/L certificate for the Foreign Ministry", "A passport, new or renewed", "A national identity card", "A driving licence and the medical", "A police clearance", "A birth certificate"],
      note: "English, Sinhala, and Tamil. You can send a photo of the receipt. The chat is not kept, and the photo is not saved.",
    },
    about: {
      kicker: "About",
      h1: "A person at a desk.",
      body: [
        "Ralahami helps you prepare for a Sri Lankan government office before you spend a day and a bus fare. You talk to him. He answers with the things you can carry: the warning if the file has one, the steps, the map, the sentence for the clerk, and a pass saved on your phone.",
        "He is not the Government of Sri Lanka, not 1919, and not a ministry website. The official rule is on the government page. His job is to stop the trip that fails because a receipt, a hotline, and a counter do not match.",
        "A hand-audited card comes from a checked file, with the date. A search-grounded card used a live page and you should confirm the fee there. Unknown means he will not invent a number. He does not rewrite an audited file.",
        "Students attesting certificates, families booking a passport, and anyone who has already lost a day at Battaramulla. Show the counter card to the clerk. Do not trust only the spoken voice.",
      ],
    },
    privacy: {
      kicker: "Privacy",
      h1: "Your papers are not kept.",
      date: "Effective 7 December 2026",
      sections: [
        { h: "What you type", p: "A question is sent so a reply can be made. Before that, identity numbers, passport numbers, personal mobiles, emails, and card numbers are masked. The conversation is not stored." },
        { h: "Receipt photos", p: "A photo is read in memory and not saved. Use a clear JPEG, PNG, or WebP under 8MB." },
        { h: "On your phone", p: "Passes and the bag checklist stay in this browser. You can wipe them. Installing the app does not upload that list." },
        { h: "What you publish", p: "A broken-number report or a note that something worked is kept for the next person. Private numbers are stripped. Do not put your story or an identity number in a public note." },
        { h: "Outside this desk", p: "If the question is not in an audited file, a masked version may be sent to Google Gemini to read official pages. Audited journeys do not need that. Nothing is sold." },
        { h: "No account", p: "There is no advertising cookie and no login. The app stores this site’s own pages so the shell can open offline. A new question still needs a connection." },
      ],
    },
    terms: {
      kicker: "Terms",
      h1: "Read the stamp before you travel.",
      date: "Effective 7 December 2026",
      sections: [
        { h: "Not the government", p: "Ralahami is not the Government of Sri Lanka, a ministry, 1919, or a lawyer. The binding instruction is the official page or the counter." },
        { h: "The stamps", p: "A hand-audited card is the best file we have, and it can go out of date. A search-grounded card must be checked on the cited page. An unknown card is a refusal to guess." },
        { h: "Your notes", p: "If you publish a correction, it must not contain a private story or an identity document. Public notes can be kept or marked fixed." },
        { h: "No promise", p: "Offices change fees and floors. This is an aid, not a promise that the visit will succeed." },
      ],
    },
    access: {
      kicker: "Accessibility",
      h1: "The words on the card are what you show.",
      body: [
        "You can move with a keyboard. The first stop is a skip link. Language choices are buttons. Counter phrases can be copied.",
        "Spoken Sinhala and Tamil use the voice on your device. That voice is often wrong. Show the screen to the clerk.",
        "If you prefer less motion, set that on your phone or computer. The information stays.",
        "A new question needs a network. Saved passes stay on the device. If something cannot be used, say so on the guides page without an identity number.",
      ],
    },
    desk: { greet: "Ayubowan. Tell me the office, or send a photo of the paper.", message: "Message", newChat: "New chat", sources: "Sources", writing: "Ralahami is writing" },
    stamps: { audited: "Hand-audited", search: "From a live page", citizen: "From a citizen", unknown: "Unknown" },
    cards: {
      inFile: "In the checked file",
      notCitizen: "Not a citizen report",
      doNotTravel: "Do not travel on this",
      auditedJourney: "Checked journey",
      searchDraft: "From a live page",
      citizenJourney: "From citizens",
      notAudited: "Not checked",
      auditedLinks: "Checked links and numbers",
      confirmLinks: "Confirm these before you travel",
      savePass: "Save pass on this phone",
      savedPass: "Saved on this phone",
      stillWorking: "Still works",
      confirmed: "Marked today",
      viewSummary: "Read the note",
      hideSummary: "Hide the note",
      trapTitle: "Read this before you travel",
    },
  },
  si: {
    nav: { home: "මුල", ask: "අහන්න", radar: "රේඩාර්", guides: "මාර්ග" },
    footer: {
      blurb: "ශ්‍රී ලංකා රජයේ වැඩ සඳහා ස්වාධීන මේසයක්. ශ්‍රී ලංකා රජයේ සේවාවක් නොවේ.",
      updated: "2026 දෙසැම්බර් 7 යාවත්කාලීනයි",
      about: "ගැන", privacy: "පෞද්ගලිකත්වය", terms: "කොන්දේසි", access: "ප්‍රවේශය",
      ask: "රාළහාමිට ලියන්න", radar: "රේඩාර්", guides: "මාර්ග", mods: "පාලකයෝ",
    },
    home: {
      h1: "රාළහාමි",
      p: "ශ්‍රී ලංකාවේ රජයේ කාර්යාල සඳහා.",
      cta: "ඉදිරියට",
      list: "බොහෝ දෙනෙක් මුලින් අහන්නේ",
      asks: ["විදේශ අමාත්‍යාංශයට A/L සහතිකය", "නව හෝ අලුත් කරන පාස්පෝට්", "ජාතික හැඳුනුම්පත", "රියදුරු බලපත්‍රය සහ වෛද්‍ය පරීක්ෂණය", "පොලිස් නිෂ්කාශනය", "උප්පැන්න සහතිකය"],
      note: "ඉංග්‍රීසි, සිංහල, දෙමළ. රිසිට් එකේ ඡායාරූපයක් යවන්න පුළුවන්. කතාබස් තබා නොගනී. ඡායාරූපය සුරකින්නේ නැහැ.",
    },
    about: {
      kicker: "ගැන",
      h1: "මේසයක ඉන්න කෙනෙක්.",
      body: [
        "දවසක් සහ බස් ගාස්තුවක් වැය කරන්න කලින් ශ්‍රී ලංකා රජයේ කාර්යාලයකට සූදානම් වෙන්න රාළහාමි උදව් කරයි. ඔබ කතා කරයි. ඔහු ඔබට ගෙනියන්න පුළුවන් දේවල් දෙයි: ගොනුවේ අනතුරු ඇඟවීමක් තිබේ නම් එය, පියවර, සිතියම, කවුන්ටරයේ කියන වාක්‍යය, දුරකථනයේ සුරකින පාස් එක.",
        "ඔහු ශ්‍රී ලංකා රජය, 1919, හෝ අමාත්‍යාංශ වෙබ් අඩවිය නොවේ. නිල නීතිය රජයේ පිටුවේ තියෙනවා. රිසිට්පත, හොට්ලයින් එක, කවුන්ටරය නොගැළපෙන නිසා වැරදෙන ගමන නවත්වන එක ඔහුගේ වැඩේ.",
        "පරීක්ෂා කළ කාඩ්පතක් පරීක්ෂා කළ ගොනුවකින් එයි, දිනය සමඟ. සජීවී පිටුවකින් ආ කාඩ්පතක ගාස්තුව ඒ පිටුවේ බලන්න. නොදන්නා නම් ඔහු අංකයක් හදන්නේ නැහැ. පරීක්ෂා කළ ගොනුවක් ඔහු වෙනස් කරන්නේ නැහැ.",
        "සහතික සහතික කරන සිසුන්, පාස්පෝට් ගන්න පවුල්, බත්තරමුල්ලේ දවසක් නැති කළ අය. කවුන්ටර් කාඩ්පත ලිපිකරුට පෙන්වන්න. හඬට පමණක් විශ්වාස නොකරන්න.",
      ],
    },
    privacy: {
      kicker: "පෞද්ගලිකත්වය",
      h1: "ඔබේ ලියකියවිලි තබා නොගනී.",
      date: "2026 දෙසැම්බර් 7 සිට",
      sections: [
        { h: "ඔබ ලියන දේ", p: "පිළිතුරක් හදන්න ප්‍රශ්නය යවනවා. ඊට කලින් හැඳුනුම් අංක, ගමන් බලපත්‍ර අංක, පුද්ගලික ජංගම, ඊමේල්, කාඩ් අංක වසනවා. කතාබස ගබඩා නොකරයි." },
        { h: "රිසිට් ඡායාරූප", p: "ඡායාරූපය මතකයේ කියවනවා. සුරකින්නේ නැහැ. පැහැදිලි JPEG, PNG, හෝ WebP, 8MB ට අඩුවෙන්." },
        { h: "දුරකථනයේ", p: "පාස් සහ බෑග් ලැයිස්තුව මෙම බ්‍රවුසරයේ පමණයි. මකන්න පුළුවන්. යෙදුම ස්ථාපනය කිරීමෙන් ඒවා යවන්නේ නැහැ." },
        { h: "ඔබ ප්‍රසිද්ධ කරන දේ", p: "කැඩුණු අංකයක් හෝ වැඩ කළ බව කියන සටහනක් ඊළඟ කෙනාට තබා ගනී. පුද්ගලික අංක ඉවත් කරයි. පොදු සටහනක ඔබේ කතාව හෝ හැඳුනුම් අංකය නොදමන්න." },
        { h: "මේ මේසයෙන් පිටත", p: "පරීක්ෂා කළ ගොනුවක නැති ප්‍රශ්නයක වසන ලද පිටපතක් නිල පිටු කියවන්න Google Gemini වෙත යා හැක. පරීක්ෂා කළ ගමන්වලට ඒක ඕන නැහැ. කිසිවක් විකුණන්නේ නැහැ." },
        { h: "ගිණුමක් නැහැ", p: "දැන්වීම් කුකී නැහැ. ලොගින් නැහැ. යෙදුම මෙම අඩවියේ පිටු තබා ගනී, කවචය නොබැඳිව විවෘත වේ. අලුත් ප්‍රශ්නයකට සම්බන්ධතාවය ඕන." },
      ],
    },
    terms: {
      kicker: "කොන්දේසි",
      h1: "යන්න කලින් මුද්‍රාව කියවන්න.",
      date: "2026 දෙසැම්බර් 7 සිට",
      sections: [
        { h: "රජය නොවේ", p: "රාළහාමි ශ්‍රී ලංකා රජය, අමාත්‍යාංශය, 1919, හෝ නීතිඥයෙක් නොවේ. බැඳෙන උපදෙස නිල පිටුව හෝ කවුන්ටරයයි." },
        { h: "මුද්‍රා", p: "පරීක්ෂා කළ කාඩ්පත අප සතු හොඳම ගොනුවයි. එය යල් විය හැක. සජීවී පිටුවකින් ආ කාඩ්පත ඒ පිටුවේ බලන්න. නොදන්නා කාඩ්පතක් යනු අනුමාන නොකිරීමයි." },
        { h: "ඔබේ සටහන්", p: "නිවැරදි කිරීමක් ප්‍රසිද්ධ කළොත් එහි පුද්ගලික කතාවක් හෝ හැඳුනුම් ලේඛනයක් නොතිබිය යුතුය." },
        { h: "පොරොන්දුවක් නැහැ", p: "කාර්යාල ගාස්තු සහ මහල් වෙනස් කරයි. මෙය උදව්වකි. ගමන සාර්ථක වේ යැයි පොරොන්දුවක් නොවේ." },
      ],
    },
    access: {
      kicker: "ප්‍රවේශය",
      h1: "කාඩ්පතේ වචන තමයි පෙන්වන්න ඕන.",
      body: [
        "යතුරුපුවරුවෙන් යන්න පුළුවන්. පළමු නැවතුම මඟ හැරීමේ සබැඳියයි. භාෂා බොත්තම්. කවුන්ටර් වාක්‍ය පිටපත් කළ හැක.",
        "කථා කරන සිංහල සහ දෙමළ ඔබේ උපාංගයේ හඬයි. ඒ හඬ බොහෝ විට වැරදියි. තිරය ලිපිකරුට පෙන්වන්න.",
        "චලනය අඩුවෙන් ඕන නම් දුරකථනයේ හෝ පරිගණකයේ සකසන්න. තොරතුරු ඉතුරු වේ.",
        "අලුත් ප්‍රශ්නයකට ජාලය ඕන. සුරකින පාස් උපාංගයේ ඉතුරු වේ. යමක් භාවිත කළ නොහැකි නම් හැඳුනුම් අංකයක් නැතුව මාර්ග පිටුවේ කියන්න.",
      ],
    },
    desk: { greet: "ආයුබෝවන්. කාර්යාලය කියන්න, නැත්නම් කොලේ ඡායාරූපයක් එවන්න.", message: "පණිවිඩය", newChat: "අලුත් කතාව", sources: "මූලාශ්‍ර", writing: "රාළහාමි ලියනවා" },
    stamps: { audited: "පරීක්ෂා කළ", search: "සජීවී පිටුවෙන්", citizen: "පුරවැසියෙකුගෙන්", unknown: "නොදනී" },
    cards: {
      inFile: "පරීක්ෂා කළ ගොනුවේ",
      notCitizen: "පුරවැසි වාර්තාවක් නොවේ",
      doNotTravel: "මේකෙන් යන්න එපා",
      auditedJourney: "පරීක්ෂා කළ ගමන",
      searchDraft: "සජීවී පිටුවෙන්",
      citizenJourney: "පුරවැසියන්ගෙන්",
      notAudited: "පරීක්ෂා කර නැහැ",
      auditedLinks: "පරීක්ෂා කළ සබැඳි සහ අංක",
      confirmLinks: "යන්න කලින් මේවා බලන්න",
      savePass: "මෙම දුරකථනයේ සුරකින්න",
      savedPass: "මෙම දුරකථනයේ සුරැකිණි",
      stillWorking: "තවම වැඩ කරනවා",
      confirmed: "අද සලකුණු කළා",
      viewSummary: "සටහන කියවන්න",
      hideSummary: "සටහන සඟවන්න",
      trapTitle: "යන්න කලින් මෙය කියවන්න",
    },
  },
  ta: {
    nav: { home: "முகப்பு", ask: "கேளுங்கள்", radar: "ராடார்", guides: "வழிகாட்டி" },
    footer: {
      blurb: "இலங்கை அரசு வேலைகளுக்கான தனி மேசை. இலங்கை அரசின் சேவை அல்ல.",
      updated: "7 டிசம்பர் 2026 அன்று புதுப்பிக்கப்பட்டது",
      about: "பற்றி", privacy: "தனியுரிமை", terms: "விதிகள்", access: "அணுகல்",
      ask: "ராளஹாமிக்கு எழுதுங்கள்", radar: "ராடார்", guides: "வழிகாட்டி", mods: "மேற்பார்வையாளர்",
    },
    home: {
      h1: "ராளஹாமி",
      p: "இலங்கையின் அரசு அலுவலகங்களுக்கு.",
      cta: "தொடரவும்",
      list: "பலர் இதிலிருந்து தொடங்குகிறார்கள்",
      asks: ["வெளிவிவகார அமைச்சுக்கான உயர்தரச் சான்றிதழ்", "புதிய அல்லது புதுப்பிக்கும் கடவுச்சீட்டு", "தேசிய அடையாள அட்டை", "சாரதி அனுமதிப்பத்திரமும் மருத்துவமும்", "பொலிஸ் நற்சான்றிதழ்", "பிறப்புச் சான்றிதழ்"],
      note: "ஆங்கிலம், சிங்களம், தமிழ். ரசீதின் படத்தை அனுப்பலாம். உரையாடல் சேமிக்கப்படாது. படம் சேமிக்கப்படாது.",
    },
    about: {
      kicker: "பற்றி",
      h1: "மேசையில் இருக்கும் ஒருவர்.",
      body: [
        "ஒரு நாள் மற்றும் பேருந்துக் கட்டணம் செலவாகும் முன் இலங்கை அரசு அலுவலகத்துக்குத் தயாராக ராளஹாமி உதவுகிறார். நீங்கள் பேசுகிறீர்கள். அவர் உங்களால் எடுத்துச் செல்லக்கூடியவற்றைத் தருகிறார்: கோப்பில் எச்சரிக்கை இருந்தால் அது, படிகள், வரைபடம், கவுண்டர் வாக்கியம், தொலைபேசியில் சேமிக்கும் பாஸ்.",
        "அவர் இலங்கை அரசும் அல்ல, 1919 உம் அல்ல, அமைச்சு இணையதளமும் அல்ல. அதிகாரப்பூர்வ விதி அரசுப் பக்கத்தில் உள்ளது. ரசீது, தொலைபேசி, கவுண்டர் ஒத்துப்போகாததால் தோல்வியடையும் பயணத்தை நிறுத்துவது அவரது வேலை.",
        "சரிபார்த்த அட்டை ஒரு கோப்பிலிருந்து வரும், தேதியுடன். நேரடிப் பக்கத்திலிருந்து வந்த அட்டையின் கட்டணத்தை அந்தப் பக்கத்தில் பாருங்கள். தெரியாது என்றால் அவர் எண்ணை உருவாக்க மாட்டார். சரிபார்த்த கோப்பை அவர் மாற்ற மாட்டார்.",
        "சான்றிதழ் அத்தாட்சிப்படுத்தும் மாணவர்கள், கடவுச்சீட்டு முன்பதிவு செய்யும் குடும்பங்கள், பத்தரமுல்லையில் ஒரு நாளை இழந்தவர்கள். கவுண்டர் அட்டையை எழுத்தரிடம் காட்டுங்கள். பேசும் குரலை மட்டும் நம்பாதீர்கள்.",
      ],
    },
    privacy: {
      kicker: "தனியுரிமை",
      h1: "உங்கள் ஆவணங்கள் வைக்கப்படாது.",
      date: "7 டிசம்பர் 2026 முதல்",
      sections: [
        { h: "நீங்கள் தட்டச்சு செய்வது", p: "பதில் அமைக்க கேள்வி அனுப்பப்படும். அதற்கு முன் அடையாள எண், கடவுச்சீட்டு எண், தனிப்பட்ட கைபேசி, மின்னஞ்சல், அட்டை எண் மறைக்கப்படும். உரையாடல் சேமிக்கப்படாது." },
        { h: "ரசீதுப் படங்கள்", p: "படம் நினைவகத்தில் படிக்கப்படும். சேமிக்கப்படாது. தெளிவான JPEG, PNG அல்லது WebP, 8MBக்குக் குறைவு." },
        { h: "உங்கள் தொலைபேசியில்", p: "பாஸும் பைப் பட்டியலும் இந்த உலாவியில் மட்டும். அழிக்கலாம். செயலியை நிறுவுவது அந்தப் பட்டியலை அனுப்பாது." },
        { h: "நீங்கள் வெளியிடுவது", p: "உடைந்த எண் அல்லது வேலை செய்தது என்ற குறிப்பு அடுத்தவருக்காக வைக்கப்படும். தனிப்பட்ட எண்கள் நீக்கப்படும். பொதுக் குறிப்பில் உங்கள் கதையையோ அடையாள எண்ணையோ போடாதீர்கள்." },
        { h: "இந்த மேசைக்கு வெளியே", p: "சரிபார்த்த கோப்பில் இல்லாத கேள்வியின் மறைத்த பதிப்பு அதிகாரப்பூர்வப் பக்கங்களைப் படிக்க Google Geminiக்குச் செல்லலாம். சரிபார்த்த பயணங்களுக்கு அது தேவையில்லை. எதுவும் விற்கப்படாது." },
        { h: "கணக்கு இல்லை", p: "விளம்பர குக்கீ இல்லை. உள்நுழைவு இல்லை. செயலி இந்தத் தளத்தின் பக்கங்களை வைத்திருக்கும், ஓடு இணைப்பில்லாமல் திறக்கும். புதிய கேள்விக்கு இணைப்பு வேண்டும்." },
      ],
    },
    terms: {
      kicker: "விதிகள்",
      h1: "பயணத்துக்கு முன் முத்திரையைப் படியுங்கள்.",
      date: "7 டிசம்பர் 2026 முதல்",
      sections: [
        { h: "அரசு அல்ல", p: "ராளஹாமி இலங்கை அரசும் அல்ல, அமைச்சும் அல்ல, 1919 உம் அல்ல, வழக்கறிஞரும் அல்ல. கட்டுப்படும் உத்தரவு அதிகாரப்பூர்வப் பக்கம் அல்லது கவுண்டர்." },
        { h: "முத்திரைகள்", p: "சரிபார்த்த அட்டை எங்களிடம் உள்ள சிறந்த கோப்பு. அது பழையதாகலாம். நேரடிப் பக்க அட்டையை அந்தப் பக்கத்தில் பாருங்கள். தெரியாத அட்டை என்பது யூகிக்க மறுப்பது." },
        { h: "உங்கள் குறிப்புகள்", p: "திருத்தத்தை வெளியிட்டால் அதில் தனிப்பட்ட கதையோ அடையாள ஆவணமோ இருக்கக்கூடாது." },
        { h: "வாக்குறுதி இல்லை", p: "அலுவலகங்கள் கட்டணத்தையும் மாடியையும் மாற்றும். இது உதவி. வருகை வெற்றி பெறும் என்ற வாக்குறுதி அல்ல." },
      ],
    },
    access: {
      kicker: "அணுகல்",
      h1: "அட்டையில் உள்ள சொற்களையே காட்ட வேண்டும்.",
      body: [
        "விசைப்பலகையால் செல்லலாம். முதல் நிறுத்தம் தவிர் இணைப்பு. மொழி தேர்வுகள் பொத்தான்கள். கவுண்டர் வாக்கியங்களை நகலெடுக்கலாம்.",
        "பேசும் சிங்களமும் தமிழும் உங்கள் சாதனத்தின் குரல். அந்தக் குரல் அடிக்கடி தவறு. திரையை எழுத்தரிடம் காட்டுங்கள்.",
        "குறைந்த அசைவு வேண்டுமென்றால் தொலைபேசி அல்லது கணினியில் அமைக்கவும். தகவல் இருக்கும்.",
        "புதிய கேள்விக்கு பிணையம் வேண்டும். சேமித்த பாஸ் சாதனத்தில் இருக்கும். ஒன்றைப் பயன்படுத்த முடியாவிட்டால் அடையாள எண் இல்லாமல் வழிகாட்டிப் பக்கத்தில் சொல்லுங்கள்.",
      ],
    },
    desk: { greet: "வணக்கம். அலுவலகத்தைச் சொல்லுங்கள், அல்லது தாளின் படத்தை அனுப்புங்கள்.", message: "செய்தி", newChat: "புதிய உரையாடல்", sources: "மூலங்கள்", writing: "ராளஹாமி எழுதுகிறார்" },
    stamps: { audited: "சரிபார்த்தது", search: "நேரடிப் பக்கம்", citizen: "குடிமகனிடமிருந்து", unknown: "தெரியாது" },
    cards: {
      inFile: "சரிபார்த்த கோப்பில்",
      notCitizen: "குடிமக்கள் அறிக்கை அல்ல",
      doNotTravel: "இதன் பேரில் செல்லாதீர்கள்",
      auditedJourney: "சரிபார்த்த பயணம்",
      searchDraft: "நேரடிப் பக்கம்",
      citizenJourney: "குடிமக்களிடமிருந்து",
      notAudited: "சரிபார்க்கவில்லை",
      auditedLinks: "சரிபார்த்த இணைப்புகளும் எண்களும்",
      confirmLinks: "செல்வதற்கு முன் இதைப் பாருங்கள்",
      savePass: "இந்தத் தொலைபேசியில் சேமி",
      savedPass: "இந்தத் தொலைபேசியில் சேமிக்கப்பட்டது",
      stillWorking: "இன்னும் வேலை செய்கிறது",
      confirmed: "இன்று குறித்தது",
      viewSummary: "குறிப்பைப் படி",
      hideSummary: "குறிப்பை மறை",
      trapTitle: "செல்வதற்கு முன் இதைப் படியுங்கள்",
    },
  },
};

type Ctx = { language: LanguageCode; setLanguage: (lang: LanguageCode) => void };

const LanguageContext = createContext<Ctx>({ language: "en", setLanguage: () => {} });

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>("en");

  useEffect(() => {
    const saved = localStorage.getItem("ralahami-lang");
    if (saved === "en" || saved === "si" || saved === "ta") {
      setLanguageState(saved);
      document.documentElement.lang = saved === "en" ? "en" : saved;
    }
  }, []);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem("ralahami-lang", lang);
    document.documentElement.lang = lang === "en" ? "en" : lang;
  };

  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  const { language, setLanguage } = useContext(LanguageContext);
  return { language, setLanguage, t: copy[language] };
}
