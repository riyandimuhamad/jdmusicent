/**
 * Default & normalized public site content (profile, hero facts, musician team,
 * portfolio, client testimonials, and official contact/social links).
 *
 * Editable directly from the Admin Panel (`/admin/content`) and stored in `settings.content`.
 * Sections still carrying the initial design placeholder carry `sample: true` (shown only in
 * `next dev`); saving a section in Admin flips `sample` to `false`, or the admin can toggle
 * `visible: false` to hide any section completely from the public site.
 */

const DEFAULT_WA = process.env.NEXT_PUBLIC_ADMIN_WA || "6285147746761";

export const ABOUT = {
  sample: true,
  founded: 2017,
  city: "Bandung",
  body: "JD Music Entertainment berdiri di Bandung pada 2017. Sejak awal, kami berkoordinasi langsung dengan wedding organizer: jadwal tampil, tata letak panggung, kebutuhan listrik, hingga lagu untuk setiap momen. Pada hari acara, Anda tidak perlu memikirkan musik sama sekali.",
};

export const FACTS = {
  sample: true,
  visible: true,
  items: [
    { value: `Sejak ${ABOUT.founded}`, label: `Berbasis di ${ABOUT.city}` },
    { value: "500+", label: "Acara dimainkan" },
    { value: "3–7", label: "Musisi per formasi" },
  ],
};

export const TEAM = {
  sample: true,
  visible: true,
  members: [
    {
      name: "Julian Dewantara",
      role: "Founder, keyboard & music director",
      body: "Lulusan konservatori musik dengan lebih dari sepuluh tahun memimpin aransemen panggung. Ia yang menyusun setiap setlist JD Music.",
    },
    {
      name: "Giselle Amanda",
      role: "Vokalis utama",
      body: "Soprano dengan warna hangat. Paling sering dipercaya untuk ballad pop Indonesia dan jazz standar.",
    },
    {
      name: "Ronaldo Sirait",
      role: "Vokalis utama",
      body: "Bariton yang kuat dan bersih, nyaman membawakan slow rock, pop terkini, hingga lagu daerah.",
    },
    {
      name: "Fikri Pratama",
      role: "Saksofon & flute",
      body: "Mengisi melodi di sela vokal dan memimpin sesi instrumental saat tamu berdatangan.",
    },
    {
      name: "Rian Hidayat",
      role: "Gitar",
      body: "Dari petikan akustik yang lembut sampai solo elektrik untuk sesi dansa.",
    },
    {
      name: "Denny Wijaya",
      role: "Bass & sound engineer",
      body: "Menjaga ritme band sekaligus memastikan tata suara jernih di setiap sudut ruangan.",
    },
  ],
};

export const PORTFOLIO = {
  sample: true,
  visible: true,
  items: [
    { type: "Pernikahan", place: "Ballroom hotel, Bandung", setup: "Grand Band, 7 musisi, tata cahaya panggung" },
    { type: "Gala korporat", place: "Malam penghargaan tahunan, Jakarta", setup: "Full Band dan sesi akustik" },
    { type: "Pernikahan", place: "Taman terbuka, Lembang", setup: "Acoustic, 4 musisi" },
    { type: "Konser intim", place: "Gedung pertunjukan, Bandung", setup: "Full Band dengan aransemen orkestral" },
    { type: "Jamuan makan malam", place: "Restoran privat, Bandung", setup: "Kuartet jazz" },
    { type: "Pernikahan adat", place: "Gedung pertemuan, Cimahi", setup: "Grand Band dengan medley lagu daerah" },
  ],
};

export const TESTIMONIALS = {
  sample: true,
  visible: true,
  featured: {
    quote:
      "Dari konsultasi pertama sampai hari acara, koordinasinya lancar. Lagu permintaan kami diaransemen ulang dan terdengar sangat personal. Banyak tamu yang menanyakan nama band-nya.",
    name: "Anisa & Randy",
    meta: "Resepsi pernikahan, Bandung",
  },
  more: [
    {
      quote:
        "Sebagai EO, saya sangat selektif soal vendor musik. JD Music selalu tepat waktu, rider teknisnya masuk akal, dan personelnya kooperatif di lapangan.",
      name: "Budi Santoso",
      meta: "Wedding organizer",
    },
    {
      quote:
        "Kami ambil paket band sekaligus undangan digital. Mengisi datanya mudah, desainnya rapi, dan totalnya lebih hemat dibanding memesan terpisah.",
      name: "Siti & Adam",
      meta: "Pernikahan intimate, Bandung",
    },
  ],
};

export const CONTACT = {
  email: "info@jdmusic.ent",
  whatsapp: DEFAULT_WA,
  whatsappLabel: "+62 851-4774-6761",
  cityRegion: "Bandung, Jawa Barat",
  hours: "Setiap hari, 09.00–21.00 WIB",
  footerTagline:
    "Live music untuk pernikahan, gala, dan acara korporat. Berbasis di Bandung, tampil di seluruh Jawa Barat dan Jabodetabek.",
  instagramUrl: "https://instagram.com/jdmusic_ent",
  youtubeUrl: "https://youtube.com",
};

export const DEFAULT_SITE_CONTENT = {
  about: ABOUT,
  facts: FACTS,
  team: TEAM,
  portfolio: PORTFOLIO,
  testimonials: TESTIMONIALS,
  contact: CONTACT,
};

function cleanText(v, max, fallback = "") {
  if (v == null) return fallback;
  return String(v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
}

function cleanHttp(v, fallback = "") {
  const s = cleanText(v, 300, "");
  if (!s) return "";
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : fallback;
  } catch {
    return fallback;
  }
}

export function normalizeSiteContent(raw) {
  const src = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};

  const rawAbout = src.about && typeof src.about === "object" ? src.about : {};
  const foundedNum = Math.round(Number(rawAbout.founded));
  const founded = Number.isFinite(foundedNum) && foundedNum >= 1950 && foundedNum <= 2100 ? foundedNum : ABOUT.founded;
  const city = cleanText(rawAbout.city, 60) || ABOUT.city;
  const about = {
    sample: typeof rawAbout.sample === "boolean" ? rawAbout.sample : ABOUT.sample,
    founded,
    city,
    body:
      cleanText(rawAbout.body, 800) ||
      `JD Music Entertainment berdiri di ${city} pada ${founded}. Sejak awal, kami berkoordinasi langsung dengan wedding organizer: jadwal tampil, tata letak panggung, kebutuhan listrik, hingga lagu untuk setiap momen. Pada hari acara, Anda tidak perlu memikirkan musik sama sekali.`,
  };

  const rawFacts = src.facts && typeof src.facts === "object" ? src.facts : {};
  const factItems = Array.isArray(rawFacts.items)
    ? rawFacts.items
        .slice(0, 4)
        .map((f) => ({ value: cleanText(f?.value, 30), label: cleanText(f?.label, 60) }))
        .filter((f) => f.value && f.label)
    : null;
  const facts = {
    sample: typeof rawFacts.sample === "boolean" ? rawFacts.sample : FACTS.sample,
    visible: typeof rawFacts.visible === "boolean" ? rawFacts.visible : true,
    items: factItems && factItems.length > 0 ? factItems : FACTS.items,
  };

  const rawTeam = src.team && typeof src.team === "object" ? src.team : {};
  const teamMembers = Array.isArray(rawTeam.members)
    ? rawTeam.members
        .slice(0, 24)
        .map((m) => ({
          name: cleanText(m?.name, 80),
          role: cleanText(m?.role, 80),
          body: cleanText(m?.body, 360),
        }))
        .filter((m) => m.name)
    : TEAM.members;
  const team = {
    sample: typeof rawTeam.sample === "boolean" ? rawTeam.sample : TEAM.sample,
    visible: typeof rawTeam.visible === "boolean" ? rawTeam.visible : true,
    members: teamMembers,
  };

  const rawPortfolio = src.portfolio && typeof src.portfolio === "object" ? src.portfolio : {};
  const portfolioItems = Array.isArray(rawPortfolio.items)
    ? rawPortfolio.items
        .slice(0, 30)
        .map((p) => ({
          type: cleanText(p?.type, 50),
          place: cleanText(p?.place, 120),
          setup: cleanText(p?.setup, 140),
        }))
        .filter((p) => p.type || p.place)
    : PORTFOLIO.items;
  const portfolio = {
    sample: typeof rawPortfolio.sample === "boolean" ? rawPortfolio.sample : PORTFOLIO.sample,
    visible: typeof rawPortfolio.visible === "boolean" ? rawPortfolio.visible : true,
    items: portfolioItems,
  };

  const rawTesti = src.testimonials && typeof src.testimonials === "object" ? src.testimonials : {};
  const featSrc = rawTesti.featured && typeof rawTesti.featured === "object" ? rawTesti.featured : TESTIMONIALS.featured;
  const featured = {
    quote: cleanText(featSrc.quote, 500) || TESTIMONIALS.featured.quote,
    name: cleanText(featSrc.name, 80) || TESTIMONIALS.featured.name,
    meta: cleanText(featSrc.meta, 100),
  };
  const moreList = Array.isArray(rawTesti.more)
    ? rawTesti.more
        .slice(0, 12)
        .map((t) => ({
          quote: cleanText(t?.quote, 400),
          name: cleanText(t?.name, 80),
          meta: cleanText(t?.meta, 100),
        }))
        .filter((t) => t.quote && t.name)
    : TESTIMONIALS.more;
  const testimonials = {
    sample: typeof rawTesti.sample === "boolean" ? rawTesti.sample : TESTIMONIALS.sample,
    visible: typeof rawTesti.visible === "boolean" ? rawTesti.visible : true,
    featured,
    more: moreList,
  };

  const rawContact = src.contact && typeof src.contact === "object" ? src.contact : {};
  const rawWa = cleanText(rawContact.whatsapp, 20).replace(/[^\d]/g, "").replace(/^0/, "62");
  const whatsapp = /^62\d{8,13}$/.test(rawWa) ? rawWa : CONTACT.whatsapp;
  const rawEmail = cleanText(rawContact.email, 120);
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) ? rawEmail : CONTACT.email;
  const contact = {
    email,
    whatsapp,
    whatsappLabel: cleanText(rawContact.whatsappLabel, 40) || CONTACT.whatsappLabel,
    cityRegion: cleanText(rawContact.cityRegion, 80) || CONTACT.cityRegion,
    hours: cleanText(rawContact.hours, 80) || CONTACT.hours,
    footerTagline: cleanText(rawContact.footerTagline, 260) || CONTACT.footerTagline,
    instagramUrl: "instagramUrl" in rawContact ? cleanHttp(rawContact.instagramUrl, "") : CONTACT.instagramUrl,
    youtubeUrl: "youtubeUrl" in rawContact ? cleanHttp(rawContact.youtubeUrl, "") : CONTACT.youtubeUrl,
  };

  return { about, facts, team, portfolio, testimonials, contact };
}
