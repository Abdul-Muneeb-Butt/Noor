
const API_BASE =
  "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions";

export const HADITH_BOOKS = [
  {
    id: "bukhari",
    name: "Sahih Bukhari",
    urdu: "صحیح بخاری",
    edition: "bukhari",
    color: "blue",
  },
  {
    id: "muslim",
    name: "Sahih Muslim",
    urdu: "صحیح مسلم",
    edition: "muslim",
    color: "brown",
  },
  {
    id: "abudawud",
    name: "Sunan Abu Dawood",
    urdu: "سنن ابو داؤد",
    edition: "abudawud",
    color: "gold",
  },
  {
    id: "nasai",
    name: "Sunan Nasai",
    urdu: "سنن نسائی",
    edition: "nasai",
    color: "black",
  },
  {
    id: "tirmidhi",
    name: "Jami at-Tirmidhi",
    urdu: "جامع ترمذی",
    edition: "tirmidhi",
    color: "green",
  },
  {
    id: "ibnmajah",
    name: "Sunan Ibn Majah",
    urdu: "سنن ابن ماجہ",
    edition: "ibnmajah",
    color: "red",
  },
];

const cache = new Map();

async function fetchJSON(url) {
  if (cache.has(url)) return cache.get(url);

  const promise = fetch(url).then((response) => {
    if (!response.ok) {
      throw new Error("Unable to load Hadith data.");
    }
    return response.json();
  }).catch((error) => {
    cache.delete(url);
    throw error;
  });

  cache.set(url, promise);
  return promise;
}

function getRows(data) {
  if (Array.isArray(data?.hadiths)) return data.hadiths;
  if (Array.isArray(data?.data?.hadiths)) return data.data.hadiths;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data)) return data;
  return [];
}

function getNumber(hadith, index) {
  return hadith.hadithnumber ??
    hadith.hadithNumber ??
    hadith.number ??
    index + 1;
}

function getText(hadith) {
  return hadith?.text ||
    hadith?.arabic ||
    hadith?.hadith ||
    "";
}

async function getEdition(edition, language) {
  const name = `${language}-${edition}`;

  return fetchJSON(`${API_BASE}/${name}.json`);
}

// Get all chapters of a selected book
export async function getHadithChapters(bookId) {
  const book = HADITH_BOOKS.find((b) => b.id === bookId);

  if (!book) {
    throw new Error("Hadith book not found.");
  }

  const [arabic, urdu] = await Promise.all([
    getEdition(book.edition, "ara"),
    getEdition(book.edition, "urd").catch(() => null),
  ]);

  const arabicMetadata = arabic.metadata || {};
  const urduMetadata = urdu?.metadata || {};

  const sections =
    arabicMetadata.sections ||
    arabicMetadata.section ||
    arabicMetadata.section_detail ||
    urduMetadata.sections ||
    urduMetadata.section ||
    {};

  let chapters = [];

  if (Array.isArray(sections)) {
    chapters = sections.map((section, index) => ({
      id: String(section.number ?? section.id ?? index + 1),
      title: section.title || section.name || `Chapter ${index + 1}`,
      urduTitle: section.urdu || section.title_urdu || "",
    }));
  } else {
    chapters = Object.entries(sections).map(([id, section]) => ({
      id: String(id),
      title:
        typeof section === "string"
          ? section
          : section?.title || section?.name || `Chapter ${id}`,
      urduTitle:
        typeof section === "object"
          ? section?.urdu || section?.title_urdu || ""
          : "",
    }));
  }

  if (!chapters.length) {
    throw new Error(
      "Chapter information is unavailable from the data source."
    );
  }

  return chapters.sort((a, b) => Number(a.id) - Number(b.id));
}

// Get Hadith of a selected chapter
export async function getHadithChapter(bookId, chapterId) {
  const book = HADITH_BOOKS.find((b) => b.id === bookId);

  if (!book) {
    throw new Error("Hadith book not found.");
  }

  const arabicURL =
    `${API_BASE}/ara-${book.edition}/sections/${chapterId}.json`;

  const urduURL =
    `${API_BASE}/urd-${book.edition}/sections/${chapterId}.json`;

  const [arabicData, urduData] = await Promise.all([
    fetchJSON(arabicURL),
    fetchJSON(urduURL).catch(() => null),
  ]);

  const arabicRows = getRows(arabicData);
  const urduRows = getRows(urduData);

  const urduMap = new Map(
    urduRows.map((h, i) => [
      String(getNumber(h, i)),
      h,
    ])
  );

  const hadiths = arabicRows.map((h, index) => {
    const number = getNumber(h, index);

    const translation =
      urduMap.get(String(number)) ||
      urduRows[index] ||
      {};

    return {
      number,
      arabic: getText(h),
      urdu: getText(translation),
      reference: `${book.name} ${number}`,
    };
  });

  return {
    chapterTitle:
      arabicData.metadata?.section ||
      arabicData.metadata?.section_title ||
      `Chapter ${chapterId}`,

    chapterUrdu:
      urduData?.metadata?.section ||
      "",

    hadiths,
  };
}
