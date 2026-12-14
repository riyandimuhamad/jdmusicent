import "server-only";
import { HttpError } from "./http";

/**
 * Whole-word profanity & spam filter for public wedding guestbook wishes.
 * Uses tokenized word matching so ordinary Indonesian words (e.g. "sosial",
 * "bangsa", "cokelat", "analisis") are never blocked by substring false positives.
 */
const BLOCKED_WORDS = new Set([
  // Indonesian profanity & slurs
  "anjing",
  "anjir",
  "anjrit",
  "ajg",
  "asu",
  "babi",
  "bajingan",
  "bangsat",
  "bgst",
  "brengsek",
  "kampret",
  "keparat",
  "kontol",
  "kntl",
  "memek",
  "mmk",
  "ngentot",
  "entot",
  "pepek",
  "perek",
  "pelacur",
  "lonte",
  "jablay",
  "jancok",
  "jancuk",
  "dancok",
  "cuk",
  "goblog",
  "goblok",
  "tolol",
  "idiot",
  "bego",
  "sinting",
  "tai",
  "taik",
  "titit",
  "pantat",
  "sialan",
  "setan",
  "iblis",
  // English profanity
  "fuck",
  "fucker",
  "fucking",
  "shit",
  "bitch",
  "bastard",
  "asshole",
  "dick",
  "pussy",
  "cunt",
  "whore",
  "slut",
  // Online gambling / spam keywords
  "judol",
  "maxwin",
  "gacor",
  "sbobet",
  "togel",
  "slot88",
  "zeus88",
  "pragmatic",
]);

const BLOCKED_PHRASES = [
  "slot gacor",
  "situs slot",
  "daftar slot",
  "judi online",
  "bonus deposit",
];

const URL_PATTERN = /\b(?:https?:\/\/|www\.)\S+/i;

function normalizeForModeration(input) {
  return String(input || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[@4]/g, "a")
    .replace(/[1!]/g, "i")
    .replace(/0/g, "o")
    .replace(/3/g, "e")
    .replace(/5|\$/g, "s")
    .replace(/(.)\1{2,}/g, "$1")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function containsBlockedContent(text) {
  if (!text) return false;
  if (URL_PATTERN.test(text)) return true;

  const norm = normalizeForModeration(text);
  if (!norm) return false;

  for (const phrase of BLOCKED_PHRASES) {
    if (norm.includes(phrase)) return true;
  }

  const tokens = norm.split(" ");
  for (const token of tokens) {
    if (BLOCKED_WORDS.has(token)) return true;
  }
  return false;
}

export function assertCleanWish(name, message) {
  if (containsBlockedContent(name) || containsBlockedContent(message)) {
    throw new HttpError(400, "Ucapan mengandung kata atau tautan yang tidak pantas.");
  }
}
