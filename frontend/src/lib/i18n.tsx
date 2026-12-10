"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { LanguageCode } from "@/lib/genui-schemas";

type Copy = {
  nav: { home: string; ask: string; radar: string; guides: string };
  footer: {
    blurb: string;
    updated: string;
    groupLearn: string;
    groupUse: string;
    groupLegal: string;
    how: string;
    about: string;
    privacy: string;
    terms: string;
    access: string;
    ask: string;
    radar: string;
    guides: string;
    mods: string;
  };
  home: {
    brand: string;
    tagline: string;
    p: string;
    save: string;
    bullets: string[];
    cta: string;
    list: string;
    asks: string[];
    note: string;
    disclaimer: string;
    howLink: string;
    whyLink: string;
    exploreHeading: string;
    howTeaser: string;
    whyTeaser: string;
    exploreCta: string;
  };
  privacy: { kicker: string; h1: string; date: string; sections: { h: string; p: string }[] };
  terms: { kicker: string; h1: string; date: string; sections: { h: string; p: string }[] };
  access: { kicker: string; h1: string; body: string[] };
  desk: {
    greet: string;
    message: string;
    newChat: string;
    sources: string;
    writing: string;
    photo: string;
    speak: string;
    send: string;
    photoNote: string;
    voiceMissing: string;
    hintVoice: string;
    hintPhoto: string;
    hintLang: string;
    stampIndependent: string;
    teachHeading: string;
    teachHint: string;
    teachFill: string;
    langNext: string;
    offlineTitle: string;
    offlineBody: string;
    onlineAgain: string;
    offlineAsk: string;
    feedback: {
      heading: string;
      thanks: string;
      helpful: string;
      correct: string;
      report: string;
      thanksDone: string;
      savedDone: string;
      checkReports: string;
      tipPrompt: string;
      tipPlaceholder: string;
      tipPublish: string;
      tipSkip: string;
      reportTitle: string;
      reportIntro: string;
      reportType: string;
      reportDetails: string;
      reportSuggest: string;
      reportSubmit: string;
      reportSending: string;
      reportDone: string;
      reportDoneHint: string;
      reportViewAll: string;
      reportCancel: string;
      reportTypeSuspicious: string;
      reportTypeInconsistency: string;
      reportTypeOutdated: string;
      reportTypeOther: string;
    };
  };
  guides: {
    reportsStatusOpen: string;
    reportsStatusReview: string;
    reportsStatusFixed: string;
    reportsStatusOther: string;
    reportsStatusDismissed: string;
    reportsCheckIntro: string;
    reportSearchPlaceholder: string;
    reportSearchEmpty: string;
    reportOffice: string;
    reportOfficeAny: string;
  };
  radar: {
    happenedToMe: string;
    happenedDone: string;
    happenedCount: string;
    happenedCountOne: string;
    flagSearchPlaceholder: string;
    flagSearchEmpty: string;
    emptyReports: string;
    lastChecked: string;
    healthEmpty: string;
    flagTitle: string;
    flagIntro: string;
    flagOffice: string;
    flagDepartment: string;
    flagTarget: string;
    flagDetails: string;
    flagSubmit: string;
    flagSending: string;
    flagSent: string;
    pagePrevious: string;
    pageNext: string;
    pageStatus: string;
    reportsPages: string;
    checksPages: string;
  };
  how: { kicker: string; h1: string; intro: string; steps: { h: string; p: string }[]; cta: string };
  why: { kicker: string; h1: string; story: string[]; learn: { h: string; p: string }[] };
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
    inconsistencyTitle: string;
    inconsistencyHint: string;
    inconsistencyShow: string;
    inconsistencyHide: string;
    inconsistencyShowAnother: string;
    inconsistencySuggestions: string;
    show: string;
    hide: string;
    shareChecklist: string;
    bagReady: string;
    fee: string;
    documentsForStep: string;
    openPortal: string;
    addCalendar: string;
    appointmentNeeded: string;
    goTo: string;
    bagList: string;
    dayOfTitle: string;
    dayOfHint: string;
    openPasses: string;
    whatToSay: string;
    sinhala: string;
    tamil: string;
    english: string;
    readAloud: string;
    stopSpeaking: string;
    copy: string;
    copied: string;
    listen: string;
    moreDetails: string;
    moreWarnings: string;
    flagBroken: string;
    reportContact: string;
    statusOnline: string;
    statusDegraded: string;
    statusBroken: string;
    statusCarrier: string;
    statusUnverified: string;
    doorToDoor: string;
    bestArrival: string;
    whatPeopleSay: string;
    typicalWait: string;
    bestWindow: string;
    openReviews: string;
    officeRoute: string;
    loadingMap: string;
    showMap: string;
    hideMap: string;
    scanMeta: string;
    issuedBy: string;
    whereYouAre: string;
    nextMove: string;
    confirmedBy: string;
    lastCheck: string;
    allGuides: string;
    beforeFare: string;
    numbersInFile: string;
    savedPasses: string;
    savedPassesHint: string;
    wipeDevice: string;
    close: string;
    noPassesYet: string;
    itemsCached: string;
  };
};

const copy: Record<LanguageCode, Copy> = {
  en: {
    nav: { home: "Home", ask: "Ask", radar: "Radar", guides: "Guides" },
    footer: {
      blurb: "Check before you go — a chat helper for everyday government errands. Not the Government of Sri Lanka.",
      updated: "Updated 7 December 2026",
      groupLearn: "Learn",
      groupUse: "Use Ralahami",
      groupLegal: "Legal",
      how: "How it works",
      about: "Why we built this — full story",
      privacy: "Privacy",
      terms: "Terms",
      access: "Accessibility",
      ask: "Message Ralahami",
      radar: "Radar",
      guides: "Guides",
      mods: "Moderators",
    },
    home: {
      brand: "Ralahami",
      tagline: "Check before you go.",
      p: "Not a search box — the uncle at the civic desk who has done this counter a hundred times, and checked the file this morning. Passport, NIC, certificates, licences: what to bring, which office, what it costs — before the bus fare.",
      save: "Made to save citizens time, money, and leave days.",
      bullets: [
        "Type or speak your question — Sinhala, Tamil, or English",
        "Send a photo of a receipt or form if you have one",
        "Get clear steps, warnings, and links on your phone",
        "Show the answer card at the counter — not guesswork",
      ],
      cta: "Open the chat",
      list: "Try asking about",
      asks: ["A/L certificate for the Foreign Ministry", "A passport, new or renewed", "A national identity card", "A driving licence and the medical", "A police clearance", "A birth certificate"],
      note: "Free to try on your phone. Your chat is not saved. Photos are read once, not stored.",
      disclaimer: "Independent helper — not the government. Always double-check fees on the official page.",
      howLink: "How it works",
      whyLink: "Why we built this — full story",
      exploreHeading: "Before you open the chat",
      howTeaser: "Photograph the paper, ask in Sinhala, Tamil, or English, and carry a clear card to the counter.",
      whyTeaser: "A receipt with dead numbers, a trip to Battaramulla, and a QR code on a wall — why Ralahami exists.",
      exploreCta: "Read more",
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
        { h: "Not the government", p: "Ralahami is an independent citizen companion — not the Government of Sri Lanka, a ministry portal, or a lawyer. The binding instruction is the official page or the counter." },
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
    desk: {
      greet: "Ayubowan. Sit — plain tea is on the desk. Name the office eating your day, or send a photo of the paper they gave you.",
      message: "Message",
      newChat: "New chat",
      sources: "Sources",
      writing: "Glasses on — writing your card",
      photo: "Photograph a paper",
      speak: "Speak",
      send: "Send",
      photoNote: "He reads the photo once. It is not stored.",
      voiceMissing: "This browser has no speech recognition. Type the question instead.",
      hintVoice: "Tap the mic — speak the way you would tell an uncle",
      hintPhoto: "Tap the camera — receipt, form, or the notice on the wall",
      hintLang: "Pick your language above — සිංහල · தமிழ் · English",
      stampIndependent: "Independent helper — not the government",
      teachHeading: "Common errands — tap to fill a first question",
      teachHint: "A good first question names the office, asks what to bring, and asks what not to do before you travel.",
      teachFill: "Fill this question",
      langNext: "Next answer will use this language. Card labels switch now.",
      offlineTitle: "You’re offline",
      offlineBody: "Saved passes stay on this phone. Open them here. A new question needs a connection.",
      onlineAgain: "You’re online again. You can ask the desk.",
      offlineAsk: "You’re offline. Open a saved pass. A new question needs a connection.",
      feedback: {
        heading: "Before you go — was this reply useful?",
        thanks: "Thanks",
        helpful: "This was helpful",
        correct: "Information is correct",
        report: "Report a problem",
        thanksDone: "Thank you — glad it helped.",
        savedDone: "Saved for other citizens on Guides — thank you.",
        checkReports: "See reports & confirmed guides",
        tipPrompt: "Add a short tip for the next person? (optional)",
        tipPlaceholder: "e.g. Counter opened at 8:45 — no ID numbers please",
        tipPublish: "Publish guide",
        tipSkip: "Skip tip",
        reportTitle: "Report an issue",
        reportIntro: "Wrong fee, outdated step, or something that did not match the office? We mask private numbers before storing.",
        reportType: "Type of issue",
        reportDetails: "What looked wrong?",
        reportSuggest: "What should it say instead? (optional)",
        reportSubmit: "Send report",
        reportSending: "Sending…",
        reportDone: "Report received",
        reportDoneHint: "It appears on Guides under change notes. Moderators can mark it reviewed.",
        reportViewAll: "View change notes",
        reportCancel: "Cancel",
        reportTypeSuspicious: "Suspicious or unverified claim",
        reportTypeInconsistency: "Does not match office / receipt",
        reportTypeOutdated: "Fee, floor, or rule changed",
        reportTypeOther: "Something else",
      },
    },
    guides: {
      reportsStatusOpen: "Open",
      reportsStatusReview: "Under review",
      reportsStatusFixed: "Fixed",
      reportsStatusOther: "Note",
      reportsStatusDismissed: "Dismissed",
      reportsCheckIntro: "Each note moves from Open to Under review, then Fixed. Agree if you saw the same problem.",
      reportSearchPlaceholder: "Search reports or type #inconsistency",
      reportSearchEmpty: "No reports match that search or tag.",
      reportOffice: "Office file",
      reportOfficeAny: "Not sure which office",
    },
    radar: {
      happenedToMe: "Happened to me too",
      happenedDone: "Marked — thanks",
      happenedCount: "citizens marked this",
      happenedCountOne: "citizen marked this",
      flagSearchPlaceholder: "Search Radar notes or type #dead-phone",
      flagSearchEmpty: "No citizen reports match that search or tag.",
      emptyReports: "No citizen reports yet. Flag a dead number or a broken link if an office stopped you.",
      lastChecked: "Last checked",
      healthEmpty: "Site checks will appear here after the portals are measured.",
      flagTitle: "Flag a broken number or link",
      flagIntro: "This goes on Radar for the next person. Do not include your NIC or mobile number.",
      flagOffice: "Office",
      flagDepartment: "Department or counter",
      flagTarget: "Phone number, URL, or counter",
      flagDetails: "What happened",
      flagSubmit: "Send to Radar",
      flagSending: "Sending…",
      flagSent: "Logged on Radar.",
      pagePrevious: "Previous",
      pageNext: "Next",
      pageStatus: "Page {page} of {pages}",
      reportsPages: "Citizen report pages",
      checksPages: "Site check pages",
    },
    how: {
      kicker: "How it works",
      h1: "You show the paper. He does the walking.",
      intro: "Ralahami is not a search box. He is the uncle who has done this counter a hundred times — except he checked this morning.",
      steps: [
        { h: "You photograph the paper", p: "The receipt, the form, the QR code on the wall. He reads the fine print — the date, the number, the warning in small type nobody told you about." },
        { h: "You ask in your words", p: "Type it, or tap the mic and speak. Sinhala, Tamil, English — whatever comes out naturally. He answers in the same." },
        { h: "He checks the file", p: "If we have a checked file for that service, you get the steps, the traps, and the exact sentence for the counter. If not, he reads the official pages live and tells you which one to trust." },
        { h: "You get a card to carry", p: "Steps, maps, the counter phrase, and a pass saved on your phone. Show the card to the clerk. Do not trust only the spoken voice." },
        { h: "You tell the next person", p: "If a number is dead or a fee moved, flag it. Radar keeps it so the next citizen does not waste the bus fare." },
      ],
      cta: "Start with a photo or a question",
    },
    why: {
      kicker: "Why this exists",
      h1: "A receipt, a dead phone line, and a QR code on a wall.",
      story: [
        "A student needs an A/L certificate attested for university. He pays at the Exam Department. The receipt says: call these numbers. None of them work.",
        "He calls the government hotline. They say: go to the Foreign Ministry in Battaramulla. He goes. They say: you needed an appointment. The website has it — somewhere.",
        "The QR code with the real instructions is printed on a wall inside the ministry. You only see it after you have already lost the day, the bus fare, and the leave you took from work.",
        "That is not a student problem. That is a system problem. Ralahami exists so the next person reads the wall before they get on the bus.",
      ],
      learn: [
        { h: "The receipt is not enough", p: "The fine print on the back often contradicts what the counter told you. We read it." },
        { h: "The hotline is not the floor", p: "Operators give partial answers. We tell you what they cannot see — the appointment, the floor, the form." },
        { h: "The website is not built for you", p: "Menus in the wrong language, PDFs from 2019, portals that time out. We translate them into steps." },
      ],
    },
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
      inconsistencyTitle: "Official sources disagree",
      inconsistencyHint: "Your steps are above. Open only the points you need — one at a time.",
      inconsistencyShow: "Show",
      inconsistencyHide: "Hide",
      inconsistencyShowAnother: "Show another disagreement",
      inconsistencySuggestions: "What you can do",
      show: "Show",
      hide: "Hide",
      shareChecklist: "Share checklist",
      bagReady: "Bag ready",
      fee: "Fee",
      documentsForStep: "Documents for this step",
      openPortal: "Open official portal",
      addCalendar: "Add calendar reminder",
      appointmentNeeded: "Appointment needed.",
      goTo: "Go to",
      bagList: "Bag list",
      dayOfTitle: "Day of the visit",
      dayOfHint: "Tick the bag list here. Save the pass on this phone so you can open it at the counter without signal.",
      openPasses: "Open saved passes",
      whatToSay: "What to say at",
      sinhala: "Sinhala",
      tamil: "Tamil",
      english: "English",
      readAloud: "Read aloud",
      stopSpeaking: "Stop",
      copy: "Copy",
      copied: "Copied",
      listen: "Listen",
      moreDetails: "Map, links, timing, and more",
      moreWarnings: "more warnings",
      flagBroken: "Flag a broken link",
      reportContact: "Report this contact",
      statusOnline: "Working",
      statusDegraded: "Slow",
      statusBroken: "Broken",
      statusCarrier: "Did not work",
      statusUnverified: "Not checked",
      doorToDoor: "Door to door",
      bestArrival: "Best arrival",
      whatPeopleSay: "What people say at the gate",
      typicalWait: "Typical wait",
      bestWindow: "Best window",
      openReviews: "Open live reviews",
      officeRoute: "Office route",
      loadingMap: "Loading map…",
      showMap: "Show map",
      hideMap: "Hide map",
      scanMeta: "Document scan · read in memory, not stored",
      issuedBy: "Issued by",
      whereYouAre: "Where you are",
      nextMove: "Next move",
      confirmedBy: "Confirmed by",
      lastCheck: "last check",
      allGuides: "All guides",
      beforeFare: "Before you pay the bus fare",
      numbersInFile: "Numbers in this file",
      savedPasses: "Saved offline passes",
      savedPassesHint: "On this device only · works without signal",
      wipeDevice: "Wipe device data",
      close: "Close",
      noPassesYet: "After a journey card, save the day-of pass. It stays on this phone.",
      itemsCached: "required items cached",
    },
  },
  si: {
    nav: { home: "මුල", ask: "අහන්න", radar: "රේඩාර්", guides: "මාර්ග" },
    footer: {
      blurb: "යන්න කලින් බලන්න — දිනපතා රජ වැඩ සඳහා කතා උදව්ව. රජයේ සේවාවක් නොවේ.",
      updated: "2026 දෙසැම්බර් 7 යාවත්කාලීනයි",
      groupLearn: "දැනගන්න",
      groupUse: "රාළහාමි භාවිතය",
      groupLegal: "නීතිමය",
      how: "වැඩ කරන හැටි",
      about: "අපි මෙය හැදුවේ ඇයි — සම්පූර්ණ කතාව",
      privacy: "පෞද්ගලිකත්වය",
      terms: "කොන්දේසි",
      access: "ප්‍රවේශය",
      ask: "රාළහාමිට ලියන්න",
      radar: "රේඩාර්",
      guides: "මාර්ග",
      mods: "පාලකයෝ",
    },
    home: {
      brand: "රාළහාමි",
      tagline: "යන්න කලින් බලන්න.",
      p: "සෙවුම් කොටුවක් නෙවෙයි — මේ කවුන්ටරය සිය වරක් කළ මාමා, අද උදේ ගොනුව පරීක්ෂා කළ කෙනා. පාස්පෝට්, හැඳුනුම්පත, සහතික, බලපත්‍ර: මොනවා ගේන්නද, කොහෙද යන්නද, ගාස්තුව කීයද — බස් ගාස්තුවට කලින්.",
      save: "කාලයත්, බස් ගාස්තුවත්, නිවාඩු දවසත් ඉතිරි කරන්න හදපු එක.",
      bullets: [
        "ලියන්න හෝ කතා කරන්න — සිංහල, දෙමළ, ඉංග්‍රීසි",
        "රිසිට් එකක් හෝ ආකෘති පත්‍රයක් තියෙනවා නම් ඡායාරූපයක් එවන්න",
        "පියවර, අනතුරු ඇඟවීම්, නිල සබැඳි දුරකථනයේම ලැබෙනවා",
        "කවුන්ටරයේ කාඩ්පත පෙන්වන්න — අනුමානවලින් යන්න එපා",
      ],
      cta: "කතාබහ අරඹන්න",
      list: "මේවා ගැන අහන්න පුළුවන්",
      asks: ["විදේශ අමාත්‍යාංශයට A/L සහතිකය", "අලුත් හෝ අලුත් කරන පාස්පෝට්", "ජාතික හැඳුනුම්පත", "රියදුරු බලපත්‍රය සහ වෛද්‍ය පරීක්ෂණය", "පොලිස් නිෂ්කාශනය", "උප්පැන්න සහතිකය"],
      note: "දුරකථනයෙන් නොමිලේ බලන්න. කතාබහ තියා ගන්නේ නැහැ. ඡායාරූපය එක පාරක් කියවලා ඉවත් කරනවා.",
      disclaimer: "ස්වාධීන උදව්වක් — රජය නොවේ. ගාස්තුව නිල පිටුවෙන් තව වරක් බලන්න.",
      howLink: "වැඩ කරන හැටි",
      whyLink: "අපි මෙය හැදුවේ ඇයි — සම්පූර්ණ කතාව",
      exploreHeading: "කතාබහ ආරම්භ කිරීමට කලින්",
      howTeaser: "කොලේ ඡායාරූපයක් ගන්න. සිංහලෙන්, දෙමළෙන් හෝ ඉංග්‍රීසියෙන් අහන්න. කවුන්ටරයට පැහැදිලි කාඩ්පතක් ගෙන යන්න.",
      whyTeaser: "වැඩ නොකරන අංක තියෙන රිසිට් එකක්, බත්තරමුල්ලට ගමනක්, බිත්තියේ QR එකක් — ඒ නිසා තමයි රාළහාමි හදලා තියෙන්නේ.",
      exploreCta: "තවත් කියවන්න",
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
        { h: "රජය නොවේ", p: "රාළහාමි ස්වාධීන පුරවැසි සහකාරියක් — ශ්‍රී ලංකා රජය, අමාත්‍යාංශ ද්වාරය, හෝ නීතිඥයෙක් නොවේ. බැඳෙන උපදෙස නිල පිටුව හෝ කවුන්ටරයයි." },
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
    desk: {
      greet: "ආයුබෝවන්. ඉන්න — මේසේ තේ එකක් තියෙනවා. දවස කා දාන කාර්යාලය කියන්න, නැත්නම් ඔවුන් දුන්න කොලේ ඡායාරූපයක් එවන්න.",
      message: "පණිවිඩය",
      newChat: "අලුත් කතාබහ",
      sources: "මූලාශ්‍ර",
      writing: "කණ්ණාඩිය දාලා — ඔයාගේ කාඩ් එක ලියනවා",
      photo: "කොලේ ඡායාරූපය",
      speak: "කතා කරන්න",
      send: "යවන්න",
      photoNote: "ඡායාරූපය එක පාරක් කියවනවා. තියා ගන්නේ නැහැ.",
      voiceMissing: "මේ බ්‍රවුසරයේ කතා හඳුනාගන්න බැහැ. ප්‍රශ්නය ලියන්න.",
      hintVoice: "මයිකය ඔබලා කතා කරන්න — මාමාට කියන විදිහට",
      hintPhoto: "කැමරාව ඔබන්න — රිසිට් එක, ආකෘති පත්‍රය, බිත්තියේ දැන්වීම",
      hintLang: "උඩින් භාෂාව තෝරන්න — සිංහල · தமிழ் · English",
      stampIndependent: "ස්වාධීන උදව්වක් — රජය නොවේ",
      teachHeading: "සාමාන්‍ය රජ වැඩ — පළමු ප්‍රශ්නය පිරවීමට තට්ටු කරන්න",
      teachHint: "හොඳ පළමු ප්‍රශ්නය කාර්යාලය නම් කරයි, මොනවා ගේන්නද අසයි, යන්න කලින් නොකළ යුතු දේ අසයි.",
      teachFill: "මේ ප්‍රශ්නය පුරවන්න",
      langNext: "ඊළඟ උත්තරය මේ භාෂාවෙන්. කාඩ් ලේබල දැන් මාරු වේ.",
      offlineTitle: "ඔබ අන්තර්ජාලයෙන් බැහැරව සිටී",
      offlineBody: "සුරකින පාස් මෙම දුරකථනයේ රැඳේ. ඒවා මෙහි අරින්න. අලුත් ප්‍රශ්නයකට සම්බන්ධතාවයක් ඕන.",
      onlineAgain: "ඔබ නැවත අන්තර්ජාලයේ. මේසයෙන් අසන්න පුළුවන්.",
      offlineAsk: "ඔබ අන්තර්ජාලයෙන් බැහැරව සිටී. සුරකින පාස් එකක් අරින්න. අලුත් ප්‍රශ්නයකට සම්බන්ධතාවයක් ඕන.",
      feedback: {
        heading: "යන්න කලින් — මේ උත්තරය උදව් වුණාද?",
        thanks: "ස්තූතියි",
        helpful: "මට උදව් වුණා",
        correct: "තොරතුරු නිවැරදියි",
        report: "ගැටලුවක් කියන්න",
        thanksDone: "ස්තූතියි — උදව් වුණා කියලා දැනගත්තා.",
        savedDone: "මාර්ග පිටුවේ අනිත් අයටත් පේන්න සුරකිනවා — ස්තූතියි.",
        checkReports: "වාර්තා සහ තහවුරු කළ මාර්ග බලන්න",
        tipPrompt: "ඊළඟ කෙනාට කෙටි ඉඟියක් තියෙනවාද? (අනිවාර්ය නැහැ)",
        tipPlaceholder: "උදා: කවුන්ටරය 8:45ට විවෘත වුණා — හැඳුනුම් අංක එපා",
        tipPublish: "මාර්ගය පළ කරන්න",
        tipSkip: "ඉඟිය නැතුව යන්න",
        reportTitle: "ගැටලුවක් කියන්න",
        reportIntro: "වැරදි ගාස්තුවක්, පරණ පියවරක්, කාර්යාලයට නොගැලපෙන දෙයක්ද? පෞද්ගලික අංක ඉවත් කරලා තමයි තියා ගන්නේ.",
        reportType: "ගැටලුවේ වර්ගය",
        reportDetails: "මොකද්ද වැරදි වුණේ?",
        reportSuggest: "ඒ වෙනුවට මොකද්ද කියන්න ඕනේ? (අනිවාර්ය නැහැ)",
        reportSubmit: "වාර්තාව යවන්න",
        reportSending: "යවනවා…",
        reportDone: "වාර්තාව ලැබුණා",
        reportDoneHint: "මාර්ග → වෙනස්කම් සටහන් යටතේ පේනවා.",
        reportViewAll: "වෙනස්කම් සටහන් බලන්න",
        reportCancel: "අවලංගු කරන්න",
        reportTypeSuspicious: "සැක සහිත හෝ තහවුරු නොවූ දෙයක්",
        reportTypeInconsistency: "කාර්යාලයට / රිසිට් එකට නොගැලපෙනවා",
        reportTypeOutdated: "ගාස්තුව, මහල හෝ නීතිය වෙනස් වුණා",
        reportTypeOther: "වෙනත් දෙයක්",
      },
    },
    guides: {
      reportsStatusOpen: "විවෘත",
      reportsStatusReview: "සමාලෝචනයේ",
      reportsStatusFixed: "සංශෝධිත",
      reportsStatusOther: "සටහන",
      reportsStatusDismissed: "ඉවත් කළා",
      reportsCheckIntro: "සෑම සටහනක්ම විවෘත → සමාලෝචනයේ → සංශෝධිත ලෙස යයි. ඔබටත් එය වුණා නම් එකඟ වන්න.",
      reportSearchPlaceholder: "වාර්තා සොයන්න හෝ #inconsistency ලියන්න",
      reportSearchEmpty: "මෙම සෙවුමට හෝ ටැගයට වාර්තා නැත.",
      reportOffice: "කාර්යාල ගොනුව",
      reportOfficeAny: "කුමන කාර්යාලයදැයි නොදනී",
    },
    radar: {
      happenedToMe: "මටත් එය වුණා",
      happenedDone: "සලකුණු කළා — ස්තූතියි",
      happenedCount: "පුරවැසියන් මෙය සලකුණු කළා",
      happenedCountOne: "පුරවැසියෙකු මෙය සලකුණු කළා",
      flagSearchPlaceholder: "රේඩාර් සටහන් සොයන්න හෝ #dead-phone ලියන්න",
      flagSearchEmpty: "මෙම සෙවුමට හෝ ටැගයට වාර්තා නැත.",
      emptyReports: "තවම පුරවැසි වාර්තා නැත. කාර්යාලයක අංකයක් හෝ සබැඳියක් කැඩුණා නම් සලකුණු කරන්න.",
      lastChecked: "අවසන් වරට පරීක්ෂා කළේ",
      healthEmpty: "ද්වාර මනින තුරු වෙබ් අඩවි පරීක්ෂා මෙහි නොපෙනේ.",
      flagTitle: "කැඩුණු අංකයක් හෝ සබැඳියක් සලකුණු කරන්න",
      flagIntro: "මෙය ඊළඟ පුද්ගලයා සඳහා රේඩාර්හි තැබේ. ඔබේ හැඳුනුම්පත් අංකය හෝ ජංගම අංකය ඇතුළත් නොකරන්න.",
      flagOffice: "කාර්යාලය",
      flagDepartment: "දෙපාර්තමේන්තුව හෝ කවුන්ටරය",
      flagTarget: "දුරකථන අංකය, URL හෝ කවුන්ටරය",
      flagDetails: "සිදු වූ දේ",
      flagSubmit: "රේඩාර් වෙත යවන්න",
      flagSending: "යවමින්…",
      flagSent: "රේඩාර්හි සටහන් විය.",
      pagePrevious: "පෙර",
      pageNext: "ඊළඟ",
      pageStatus: "පිටුව {page} / {pages}",
      reportsPages: "පුරවැසි වාර්තා පිටු",
      checksPages: "වෙබ් අඩවි පරීක්ෂා පිටු",
    },
    how: {
      kicker: "එය වැඩ කරන හැටි",
      h1: "කොලේ ඔබ පෙන්වන්න. ඇවිදීම ඔහු කරයි.",
      intro: "රාළහාමි සෙවුම් කොටුවක් නොවේ. මේ කවුන්ටරය සිය වරක් කළ මාමා කෙනෙක් වගේ — හැබැයි අද උදේ පරීක්ෂා කළේය.",
      steps: [
        { h: "කොලේ ඡායාරූපය ගන්න", p: "රිසිට් එක, ෆෝරම් එක, බිත්තියේ QR කේතය. පාටි අකුරු කියවයි — දිනය, අංකය, කිසිවෙකු නොකියන අනතුරු ඇඟවීම." },
        { h: "ඔබේ වචනවලින් අහන්න", p: "ටයිප් කරන්න, හෝ මයික් එකට තට්ටු කර කතා කරන්න. සිංහල, දෙමළ, ඉංග්‍රීසි — ස්වාභාවිකව එන දෙයින්. ඔහු ඒ විදියටම උත්තර දෙයි." },
        { h: "ඔහු ගොනුව බලයි", p: "පරීක්ෂා කළ ගොනුවක් තිබේ නම් පියවර, උගුලු, කවුන්ටරයේ කියන වාක්‍යය ලැබෙයි. නැත්නම් සජීවී නිල පිටු කියවා, කුමට විශ්වාස කරන්නද කියලා කියයි." },
        { h: "ගෙනියන කාඩ්පතක් ලැබෙයි", p: "පියවර, සිතියම්, කවුන්ටර් වාක්‍යය, දුරකථනයේ සුරකින පාස් එක. ලිපිකරුට කාඩ්පත පෙන්වන්න. හඬට පමණක් විශ්වාස නොකරන්න." },
        { h: "ඊළඟ කෙනාට කියන්න", p: "අංකයක් කැඩුණොත් හෝ ගාස්තුවක් වෙනස් වුණොත් සලකුණු කරන්න. රේඩාර් ඊළඟ පුරවැසියා බස් ගාස්තුව නැති නොකරයි." },
      ],
      cta: "ඡායාරූපයකින් හෝ ප්‍රශ්නයකින් අරඹන්න",
    },
    why: {
      kicker: "මෙය හැදුණු හැටි",
      h1: "රිසිට් එකක්, නිකම් දුරකථනයක්, බිත්තියක QR කේතයක්.",
      story: [
        "ශිෂ්‍යයෙකුට විශ්වවිද්‍යාල ලියාපදිංචියට A/L සහතිකය සහතික කරවගන්න ඕන. විභාග දෙපාර්තමේන්තුවේ ගාස්තුව ගෙවයි. රිසිට්පතේ පිටුපස: මේ අංකවලට කතා කරන්න. කිසිම එකක් වැඩ කරන්නේ නැහැ.",
        "රජයේ හොට්ලයින් එකට කතා කරයි. කියනවා: බත්තරමුල්ල විදේශ අමාත්‍යාංශයට යන්න. යයි. කියනවා: ඇමතුම් විශේෂිතයක් අවශ්‍යයි. වෙබ් අඩවියේ තියෙනවා — කොහෙදෝ.",
        "ඇත්තටම උපදෙස් තියෙන QR කේතය අමාත්‍යාංශය ඇතුළේ බිත්තියක. දවසත්, බස් ගාස්තුවත්, වැඩින් අරන් නිවාඩුත් නැති කළාට පස්සේ විතරයි ඒක පේන්නේ.",
        "ඒක ශිෂ්‍යයෙකුගේ ප්‍රශ්නයක් නොවේ. ඒක පද්ධතියේ ප්‍රශ්නයක්. බස් එකට නැගීමට කලින් බිත්තිය කියවන්න ඊළඟ කෙනාට පුළුවන් වෙන්න රාළහාමි ඉන්නේ.",
      ],
      learn: [
        { h: "රිසිට් එක ප්‍රමාණවත් නොවේ", p: "පිටුපස පාටි අකුරු බොහෝ විට කවුන්ටරය කියන දේට විරුද්ධයි. අපි ඒක කියවයි." },
        { h: "හොට්ලයින් එක මහල නොවේ", p: "ක්‍රියාකරුවන් අර්ධ උත්තර දෙයි. ඔවුන්ට නොපෙනෙන දේ අපි කියමු — ඇමතුම් විශේෂිතය, මහල, ෆෝරම් එක." },
        { h: "වෙබ් අඩවිය ඔබට හදලා නැහැ", p: "වැරදි භාෂාවේ මෙනු, 2019 දී PDF, ඉල්ලීම් කාලය ඉකුත් වන ද්වාර. අපි ඒවා පියවර බවට පරිවර්තනය කරමු." },
      ],
    },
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
      inconsistencyTitle: "නිල මූලාශ්‍ර අසමඟතයි",
      inconsistencyHint: "පියවර ඉහළින්. ඔබට අවශ්‍ය ඒවා පමණක් එකින් එක විවෘත කරන්න.",
      inconsistencyShow: "පෙන්වන්න",
      inconsistencyHide: "සඟවන්න",
      inconsistencyShowAnother: "තව අසමඟතියක් පෙන්වන්න",
      inconsistencySuggestions: "ඔබට කළ හැකි දේ",
      show: "පෙන්වන්න",
      hide: "සඟවන්න",
      shareChecklist: "ලැයිස්තුව බෙදාගන්න",
      bagReady: "බෑගය සූදානම්",
      fee: "ගාස්තුව",
      documentsForStep: "මේ පියවරට ලියකියවිලි",
      openPortal: "නිල ද්වාරය අරින්න",
      addCalendar: "දින දර්ශන මතක් කිරීම එක් කරන්න",
      appointmentNeeded: "වෙන්කිරීමක් අවශ්‍යයි.",
      goTo: "යන්න",
      bagList: "බෑග් ලැයිස්තුව",
      dayOfTitle: "යන දවස",
      dayOfHint: "බෑග් ලැයිස්තුව මෙහි සලකුණු කරන්න. සංඥා නැතිව කවුන්ටරයේ විවෘත කිරීමට පාස් එක මෙම දුරකථනයේ සුරකින්න.",
      openPasses: "සුරැකි පාස් අරින්න",
      whatToSay: "කියන්න ඕන දේ —",
      sinhala: "සිංහල",
      tamil: "දෙමළ",
      english: "ඉංග්‍රීසි",
      readAloud: "හඬින් කියවන්න",
      stopSpeaking: "නවත්වන්න",
      copy: "පිටපත් කරන්න",
      copied: "පිටපත් විය",
      listen: "අහන්න",
      moreDetails: "සිතියම, සබැඳි, කාලය සහ තවත්",
      moreWarnings: "තව අනතුරු ඇඟවීම්",
      flagBroken: "කැඩුණු සබැඳියක් සලකුණු කරන්න",
      reportContact: "මේ සම්බන්ධතාව වාර්තා කරන්න",
      statusOnline: "වැඩ කරයි",
      statusDegraded: "මන්දගාමී",
      statusBroken: "කැඩී ඇත",
      statusCarrier: "වැඩ කළේ නැහැ",
      statusUnverified: "පරීක්ෂා කර නැහැ",
      doorToDoor: "දොරේ සිට දොරට",
      bestArrival: "හොඳම පැමිණීම",
      whatPeopleSay: "දොරටුවේ අය කියන දේ",
      typicalWait: "සාමාන්‍ය රැඳීම",
      bestWindow: "හොඳම වේලාව",
      openReviews: "සජීවී සමාලෝචන අරින්න",
      officeRoute: "කාර්යාල මාර්ගය",
      loadingMap: "සිතියම පූරණය වේ…",
      showMap: "සිතියම පෙන්වන්න",
      hideMap: "සිතියම සඟවන්න",
      scanMeta: "ලේඛන ස්කෑන් · මතකයේ කියවයි, ගබඩා නොකරයි",
      issuedBy: "නිකුත් කළේ",
      whereYouAre: "ඔබ සිටින තැන",
      nextMove: "ඊළඟ පියවර",
      confirmedBy: "තහවුරු කළේ",
      lastCheck: "අවසන් පරීක්ෂාව",
      allGuides: "සියලු මාර්ග",
      beforeFare: "බස් ගාස්තුව ගෙවන්න කලින්",
      numbersInFile: "මේ ගොනුවේ අංක",
      savedPasses: "නොබැඳිව සුරැකි පාස්",
      savedPassesHint: "මෙම උපාංගයේ පමණි · සංඥා නැතිව වැඩ කරයි",
      wipeDevice: "උපාංග දත්ත මකන්න",
      close: "වසන්න",
      noPassesYet: "ගමන් කාඩ්පතට පසු දවසේ පාස් එක සුරකින්න. එය මෙම දුරකථනයේ රැඳේ.",
      itemsCached: "අවශ්‍ය අයිතම සුරැකිණි",
    },
  },
  ta: {
    nav: { home: "முகப்பு", ask: "கேளுங்கள்", radar: "ராடார்", guides: "வழிகாட்டி" },
    footer: {
      blurb: "செல்வதற்கு முன் சரிபாருங்கள் — தினசரி அரசுப் பணிக்கான உரையாடல் உதவி. இலங்கை அரசு அல்ல.",
      updated: "7 டிசம்பர் 2026 அன்று புதுப்பிக்கப்பட்டது",
      groupLearn: "மேலும் அறிய",
      groupUse: "ராளஹாமி பயன்பாடு",
      groupLegal: "சட்டம்",
      how: "இது எப்படி வேலை செய்கிறது",
      about: "நாங்கள் ஏன் உருவாக்கினோம் — முழுக் கதை",
      privacy: "தனியுரிமை",
      terms: "விதிகள்",
      access: "அணுகல்",
      ask: "ராளஹாமிக்கு எழுதுங்கள்",
      radar: "ராடார்",
      guides: "வழிகாட்டி",
      mods: "மேற்பார்வையாளர்",
    },
    home: {
      brand: "ராளஹாமி",
      tagline: "போவதற்கு முன் பாருங்கள்.",
      p: "தேடல் பெட்டி அல்ல — இந்தக் கவுண்டரை நூறு முறை செய்த மாமா, இன்று காலை கோப்பைச் சரிபார்த்தவர். கடவுச்சீட்டு, அடையாள அட்டை, சான்றிதழ், உரிமம்: என்ன எடுக்க வேண்டும், எந்த அலுவலகம், கட்டணம் எவ்வளவு — பேருந்துக் கட்டணத்துக்கு முன்.",
      save: "நேரத்தையும், பேருந்துக் கட்டணத்தையும், விடுமுறை நாளையும் மிச்சப்படுத்தவே இது.",
      bullets: [
        "எழுதுங்கள் அல்லது பேசுங்கள் — தமிழ், சிங்களம், ஆங்கிலம்",
        "ரசீது அல்லது படிவம் இருந்தால் படம் அனுப்புங்கள்",
        "படிகள், எச்சரிக்கைகள், அதிகாரப்பூர்வ இணைப்புகள் தொலைபேசியிலேயே",
        "கவுண்டரில் அட்டையைக் காட்டுங்கள் — யூகத்தில் போக வேண்டாம்",
      ],
      cta: "உரையாடலைத் தொடங்குங்கள்",
      list: "இவற்றைப் பற்றிக் கேட்கலாம்",
      asks: ["வெளிவிவகார அமைச்சுக்கான உயர்தரச் சான்றிதழ்", "புதிய அல்லது புதுப்பிக்கும் கடவுச்சீட்டு", "தேசிய அடையாள அட்டை", "சாரதி உரிமமும் மருத்துவப் பரிசோதனையும்", "பொலிஸ் நற்சான்றிதழ்", "பிறப்புச் சான்றிதழ்"],
      note: "தொலைபேசியில் இலவசம். உரையாடல் சேமிக்கப்படாது. படம் ஒருமுறை படித்து நீக்கப்படும்.",
      disclaimer: "தனியார் உதவி — அரசு அல்ல. கட்டணத்தை அதிகாரப்பூர்வப் பக்கத்தில் மீண்டும் பாருங்கள்.",
      howLink: "இது எப்படி வேலை செய்கிறது",
      whyLink: "நாங்கள் ஏன் உருவாக்கினோம் — முழுக் கதை",
      exploreHeading: "உரையாடலைத் திறப்பதற்கு முன்",
      howTeaser: "தாளின் படம் எடுங்கள். தமிழ், சிங்களம் அல்லது ஆங்கிலத்தில் கேளுங்கள். கவுண்டரில் காட்ட அட்டையை எடுத்துச் செல்லுங்கள்.",
      whyTeaser: "வேலை செய்யாத எண்களுள்ள ரசீது, பத்தரமுல்ல பயணம், சுவரில் QR — அதனால்தான் ராளஹாமி.",
      exploreCta: "மேலும் படியுங்கள்",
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
        { h: "அரசு அல்ல", p: "ராளஹாமி தனி குடிமக்கள் துணை — இலங்கை அரசும் அல்ல, அமைச்சுத் தளமும் அல்ல, வழக்கறிஞரும் அல்ல. கட்டுப்படும் உத்தரவு அதிகாரப்பூர்வப் பக்கம் அல்லது கவுண்டர்." },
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
    desk: {
      greet: "வணக்கம். உக்காருங்க — மேசையில் டீ இருக்கு. உங்கள் நாளைத் தின்னும் அலுவலகத்தைச் சொல்லுங்க, இல்லையெனில் அவர்கள் தந்த தாளின் படத்தை அனுப்புங்கள்.",
      message: "செய்தி",
      newChat: "புதிய உரையாடல்",
      sources: "மூலங்கள்",
      writing: "கண்ணாடி போட்டு — உங்கள் அட்டையை எழுதுகிறேன்",
      photo: "தாளின் படம்",
      speak: "பேசுங்கள்",
      send: "அனுப்புங்கள்",
      photoNote: "படம் ஒருமுறை படிக்கப்படும். வைக்கப்படாது.",
      voiceMissing: "இந்த உலாவியில் பேச்சை அறிய முடியாது. கேள்வியை எழுதுங்கள்.",
      hintVoice: "மைக்கை அழுத்திப் பேசுங்கள் — மாமாவிடம் சொல்வது போல",
      hintPhoto: "கேமராவை அழுத்துங்கள் — ரசீது, படிவம், சுவர் அறிவிப்பு",
      hintLang: "மேலே மொழியைத் தேர்ந்தெடுங்கள் — සිංහල · தமிழ் · English",
      stampIndependent: "தனியார் உதவி — அரசு அல்ல",
      teachHeading: "பொதுவான அலுவலக வேலைகள் — முதல் கேள்வியை நிரப்ப தட்டுங்கள்",
      teachHint: "நல்ல முதல் கேள்வி அலுவலகத்தைப் பெயரிடும், என்ன எடுக்க வேண்டும் என்று கேட்கும், செல்வதற்கு முன் என்ன செய்யக்கூடாது என்று கேட்கும்.",
      teachFill: "இந்தக் கேள்வியை நிரப்பு",
      langNext: "அடுத்த பதில் இந்த மொழியில் வரும். அட்டை முத்திரைகள் இப்போது மாறும்.",
      offlineTitle: "நீங்கள் ஆஃப்லைனில் உள்ளீர்கள்",
      offlineBody: "சேமித்த பாஸ்கள் இந்தத் தொலைபேசியில் இருக்கும். அவற்றை இங்கே திறக்கவும். புதிய கேள்விக்கு இணைப்பு வேண்டும்.",
      onlineAgain: "நீங்கள் மீண்டும் ஆன்லைனில் உள்ளீர்கள். மேசையிடம் கேட்கலாம்.",
      offlineAsk: "நீங்கள் ஆஃப்லைனில் உள்ளீர்கள். சேமித்த பாஸைத் திறக்கவும். புதிய கேள்விக்கு இணைப்பு வேண்டும்.",
      feedback: {
        heading: "போவதற்கு முன் — இந்தப் பதில் உதவியா?",
        thanks: "நன்றி",
        helpful: "இது உதவியாக இருந்தது",
        correct: "தகவல் சரியானது",
        report: "சிக்கலைச் சொல்லுங்கள்",
        thanksDone: "நன்றி — உதவியாக இருந்தது என்று தெரிந்தது.",
        savedDone: "வழிகாட்டிப் பக்கத்தில் மற்றவருக்கும் சேமிக்கப்பட்டது — நன்றி.",
        checkReports: "தெரிவிப்புகளையும் உறுதிப்படுத்திய வழிகளையும் பாருங்கள்",
        tipPrompt: "அடுத்தவருக்குச் சிறிய குறிப்பு இருக்கா? (கட்டாயமில்லை)",
        tipPlaceholder: "எ.கா. கவுண்டர் 8:45க்குத் திறந்தது — அடையாள எண்கள் வேண்டாம்",
        tipPublish: "வழியை வெளியிடுங்கள்",
        tipSkip: "குறிப்பு இல்லாமல் தொடரவும்",
        reportTitle: "சிக்கலைச் சொல்லுங்கள்",
        reportIntro: "தவறான கட்டணம், பழைய படி, அலுவலகத்துடன் பொருந்தவில்லையா? தனிப்பட்ட எண்கள் சேமிக்கும் முன் அகற்றப்படும்.",
        reportType: "சிக்கலின் வகை",
        reportDetails: "என்ன தவறாகத் தெரிந்தது?",
        reportSuggest: "அதற்குப் பதிலாக என்ன இருக்க வேண்டும்? (விரும்பினால்)",
        reportSubmit: "தெரிவிப்பை அனுப்பு",
        reportSending: "அனுப்புகிறது…",
        reportDone: "தெரிவிப்பு பெறப்பட்டது",
        reportDoneHint: "வழிகாட்டி → மாற்றக் குறிப்புகளில் காட்டப்படும்.",
        reportViewAll: "மாற்றக் குறிப்புகளைக் காண்க",
        reportCancel: "ரத்து",
        reportTypeSuspicious: "சந்தேகத்திற்குரிய / சரிபார்க்கப்படாத கூற்று",
        reportTypeInconsistency: "அலுவலகம் / ரசீதுக்குப் பொருந்தவில்லை",
        reportTypeOutdated: "கட்டணம், தளம் அல்லது விதி மாறியது",
        reportTypeOther: "வேறு ஏதாவது",
      },
    },
    guides: {
      reportsStatusOpen: "திறந்தது",
      reportsStatusReview: "மதிப்பாய்வில்",
      reportsStatusFixed: "சரி செய்யப்பட்டது",
      reportsStatusOther: "குறிப்பு",
      reportsStatusDismissed: "நிராகரிக்கப்பட்டது",
      reportsCheckIntro: "ஒவ்வொரு குறிப்பும் திறந்தது → மதிப்பாய்வில் → சரி செய்யப்பட்டது என நகரும். உங்களுக்கும் இதுவே நேர்ந்தால் ஒப்புக்கொள்ளுங்கள்.",
      reportSearchPlaceholder: "தெரிவிப்புகளைத் தேடுங்கள் அல்லது #inconsistency என தட்டச்சு செய்யுங்கள்",
      reportSearchEmpty: "இந்தத் தேடல் அல்லது குறிச்சொல்லுக்கு பொருந்தும் தெரிவிப்பு இல்லை.",
      reportOffice: "அலுவலகக் கோப்பு",
      reportOfficeAny: "எந்த அலுவலகம் என்று உறுதியில்லை",
    },
    radar: {
      happenedToMe: "எனக்கும் இது நடந்தது",
      happenedDone: "குறியிடப்பட்டது — நன்றி",
      happenedCount: "குடிமக்கள் குறித்துள்ளனர்",
      happenedCountOne: "ஒரு குடிமகன் குறித்துள்ளார்",
      flagSearchPlaceholder: "ராடார் குறிப்புகளைத் தேடுங்கள் அல்லது #dead-phone என தட்டச்சு செய்யுங்கள்",
      flagSearchEmpty: "இந்தத் தேடல் அல்லது குறிச்சொல்லுக்கு பொருந்தும் அறிக்கை இல்லை.",
      emptyReports: "இன்னும் குடிமக்கள் அறிக்கை இல்லை. எண் செயலிழந்தால் அல்லது இணைப்பு உடைந்தால் குறியுங்கள்.",
      lastChecked: "கடைசியாகச் சரிபார்த்தது",
      healthEmpty: "தளங்கள் அளவிடப்படும் வரை சரிபார்ப்புகள் இங்கே தோன்றாது.",
      flagTitle: "உடைந்த எண் அல்லது இணைப்பைக் குறியுங்கள்",
      flagIntro: "இது அடுத்தவருக்காக ராடாரில் இருக்கும். உங்கள் அடையாள அட்டை அல்லது கைபேசி எண்ணைச் சேர்க்க வேண்டாம்.",
      flagOffice: "அலுவலகம்",
      flagDepartment: "துறை அல்லது கவுண்டர்",
      flagTarget: "தொலைபேசி எண், URL அல்லது கவுண்டர்",
      flagDetails: "நடந்தது என்ன",
      flagSubmit: "ராடாருக்கு அனுப்பு",
      flagSending: "அனுப்புகிறது…",
      flagSent: "ராடாரில் பதிவானது.",
      pagePrevious: "முந்தைய",
      pageNext: "அடுத்த",
      pageStatus: "பக்கம் {page} / {pages}",
      reportsPages: "குடிமக்கள் அறிக்கைப் பக்கங்கள்",
      checksPages: "தளச் சரிபார்ப்புப் பக்கங்கள்",
    },
    how: {
      kicker: "இது எப்படி வேலை செய்கிறது",
      h1: "தாளை நீங்கள் காட்டுங்கள். நடப்பது அவர்.",
      intro: "ராளஹாமி தேடல் பெட்டி அல்ல. இந்தக் கவுண்டரை நூறு முறை செய்த மாமா போல — ஆனால் இன்று காலை சரிபார்த்தவர்.",
      steps: [
        { h: "தாளின் படம் எடுங்கள்", p: "ரசீது, படிவம், சுவரின் QR. சிறிய அச்சைப் படிக்கிறார் — தேதி, எண், யாரும் சொல்லாத எச்சரிக்கை." },
        { h: "உங்கள் வார்த்தைகளில் கேளுங்கள்", p: "தட்டச்சு செய்யுங்கள், அல்லது மைக்கைத் தட்டிப் பேசுங்கள். தமிழ், சிங்களம், ஆங்கிலம் — இயல்பாக வருவது. அவர் அதே போல் பதில் தருகிறார்." },
        { h: "அவர் கோப்பைப் பார்க்கிறார்", p: "சரிபார்த்த கோப்பு இருந்தால் படிகள், எச்சரிக்கைகள், கவுண்டர் வாக்கியம் கிடைக்கும். இல்லையென்றால் நேரடி அதிகாரப்பூர்வ பக்கங்களைப் படித்து, எதை நம்புவது என்று சொல்லுகிறார்." },
        { h: "எடுத்துச் செல்லும் அட்டை கிடைக்கும்", p: "படிகள், வரைபடங்கள், கவுண்டர் வாக்கியம், தொலைபேசியில் சேமித்த பாஸ். எழுத்தரிடம் அட்டையைக் காட்டுங்கள். குரலை மட்டும் நம்பாதீர்கள்." },
        { h: "அடுத்தவருக்குச் சொல்லுங்கள்", p: "எண் உடைந்தால் அல்லது கட்டணம் மாறினால் குறியுங்கள். ராடார் அடுத்த குடிமகன் பேருந்துக் கட்டணத்தை வீணாக்காமல் தடுக்கிறது." },
      ],
      cta: "படத்துடன் அல்லது கேள்வியுடன் தொடங்குங்கள்",
    },
    why: {
      kicker: "இது ஏன் உருவானது",
      h1: "ஒரு ரசீது, ஒரு உடைந்த தொலைபேசி, சுவரில் ஒரு QR.",
      story: [
        "மாணவருக்குப் பல்கலைக்கழகப் பதிவுக்கு A/L சான்றிதழை அத்தாட்சிப்படுத்த வேண்டும். பரீட்சைத் திணைக்களத்தில் கட்டணம் செலுத்துகிறார். ரசீதின் பின்புறம்: இந்த எண்களை அழையுங்கள். ஒன்றும் வேலை செய்யவில்லை.",
        "அரசு உதவி எண்ணை அழைக்கிறார். சொல்லுகிறார்கள்: பத்தரமுல்லை வெளிவிவகார அமைச்சுக்குச் செல்லுங்கள். செல்கிறார். சொல்லுகிறார்கள்: முன்பதிவு வேண்டும். இணையதளத்தில் உள்ளது — எங்கோ.",
        "உண்மையான வழிகாட்டல் உள்ள QR குறியீடு அமைச்சின் உள்ளே சுவரில். நாளையும், பேருந்துக் கட்டணத்தையும், வேலையிலிருந்து எடுத்த விடுப்பையும் இழந்த பிறகுதான் அது தெரிகிறது.",
        "அது மாணவர் பிரச்சனை அல்ல. அது அமைப்பின் பிரச்சனை. பேருந்தில் ஏறும் முன் சுவரைப் படிக்க அடுத்தவருக்கு உதவ ராளஹாமி இருக்கிறார்.",
      ],
      learn: [
        { h: "ரசீது போதாது", p: "பின்புறச் சிறிய அச்சு பெரும்பாலும் கவுண்டர் சொன்னதற்கு முரண். நாங்கள் அதைப் படிக்கிறோம்." },
        { h: "உதவி எண் தரை அல்ல", p: "ஆபரேட்டர்கள் பாதி பதில் தருகிறார்கள். அவர்களுக்குத் தெரியாததை நாங்கள் சொல்கிறோம் — முன்பதிவு, தரை, படிவம்." },
        { h: "இணையதளம் உங்களுக்காக அல்ல", p: "தவறான மொழியில் மெனுக்கள், 2019 PDFகள், நேரம் முடிவதற்குள் நிறுத்தும் போர்டல்கள். நாங்கள் அவற்றைப் படிகளாக மொழிபெயர்க்கிறோம்." },
      ],
    },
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
      inconsistencyTitle: "அதிகாரப்பூர்வ மூலங்கள் ஒத்துப்போவதில்லை",
      inconsistencyHint: "படிகள் மேலே. தேவையானதை மட்டும் ஒவ்வொன்றாகத் திறக்கவும்.",
      inconsistencyShow: "காட்டு",
      inconsistencyHide: "மறை",
      inconsistencyShowAnother: "மற்றொரு முரண்பாட்டைக் காட்டு",
      inconsistencySuggestions: "நீங்கள் செய்யக்கூடியவை",
      show: "காட்டு",
      hide: "மறை",
      shareChecklist: "பட்டியலைப் பகிர்",
      bagReady: "பை தயார்",
      fee: "கட்டணம்",
      documentsForStep: "இந்தப் படிக்கு ஆவணங்கள்",
      openPortal: "அதிகாரப்பூர்வ தளத்தைத் திற",
      addCalendar: "நாள்காட்டி நினைவூட்டல் சேர்",
      appointmentNeeded: "முன்பதிவு தேவை.",
      goTo: "செல்லுங்கள்",
      bagList: "பைப் பட்டியல்",
      dayOfTitle: "செல்லும் நாள்",
      dayOfHint: "பைப் பட்டியலை இங்கே குறியுங்கள். சிக்னல் இல்லாமல் கவுண்டரில் திறக்க இந்தத் தொலைபேசியில் பாஸைச் சேமியுங்கள்.",
      openPasses: "சேமித்த பாஸ்களைத் திற",
      whatToSay: "சொல்ல வேண்டியது —",
      sinhala: "சிங்களம்",
      tamil: "தமிழ்",
      english: "ஆங்கிலம்",
      readAloud: "சத்தமாகப் படி",
      stopSpeaking: "நிறுத்து",
      copy: "நகலெடு",
      copied: "நகலெடுக்கப்பட்டது",
      listen: "கேளுங்கள்",
      moreDetails: "வரைபடம், இணைப்புகள், நேரம் மற்றும் மேலும்",
      moreWarnings: "மேலும் எச்சரிக்கைகள்",
      flagBroken: "உடைந்த இணைப்பைக் குறி",
      reportContact: "இந்தத் தொடர்பைத் தெரிவி",
      statusOnline: "வேலை செய்கிறது",
      statusDegraded: "மெதுவாக",
      statusBroken: "உடைந்தது",
      statusCarrier: "வேலை செய்யவில்லை",
      statusUnverified: "சரிபார்க்கவில்லை",
      doorToDoor: "கதவிலிருந்து கதவு",
      bestArrival: "சிறந்த வருகை",
      whatPeopleSay: "வாயிலில் மக்கள் சொல்வது",
      typicalWait: "வழக்கமான காத்திருப்பு",
      bestWindow: "சிறந்த நேரம்",
      openReviews: "நேரடி விமர்சனங்களைத் திற",
      officeRoute: "அலுவலக வழி",
      loadingMap: "வரைபடம் ஏற்றப்படுகிறது…",
      showMap: "வரைபடத்தைக் காட்டு",
      hideMap: "வரைபடத்தை மறை",
      scanMeta: "ஆவண ஸ்கேன் · நினைவகத்தில் படிக்கப்படும், சேமிக்கப்படாது",
      issuedBy: "வழங்கியது",
      whereYouAre: "நீங்கள் இருக்கும் இடம்",
      nextMove: "அடுத்த படி",
      confirmedBy: "உறுதி செய்தவர்கள்",
      lastCheck: "கடைசி சரிபார்ப்பு",
      allGuides: "அனைத்து வழிகாட்டிகளும்",
      beforeFare: "பேருந்துக் கட்டணம் செலுத்தும் முன்",
      numbersInFile: "இந்தக் கோப்பில் உள்ள எண்கள்",
      savedPasses: "ஆஃப்லைனில் சேமித்த பாஸ்கள்",
      savedPassesHint: "இந்தச் சாதனத்தில் மட்டும் · சிக்னல் இல்லாமல் வேலை செய்யும்",
      wipeDevice: "சாதனத் தரவை அழி",
      close: "மூடு",
      noPassesYet: "பயண அட்டைக்குப் பிறகு அன்றைய பாஸைச் சேமியுங்கள். அது இந்தத் தொலைபேசியில் இருக்கும்.",
      itemsCached: "தேவையான பொருட்கள் சேமிக்கப்பட்டன",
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
