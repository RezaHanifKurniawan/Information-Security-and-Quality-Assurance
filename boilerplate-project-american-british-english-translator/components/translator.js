const americanOnly = require('./american-only.js');
const americanToBritishSpelling = require('./american-to-british-spelling.js');
const americanToBritishTitles = require('./american-to-british-titles.js');
const britishOnly = require('./british-only.js');

const reverseDict = (obj) =>
  Object.fromEntries(Object.entries(obj).map(([k, v]) => [v, k]));

const britishToAmericanSpelling = reverseDict(americanToBritishSpelling);
const britishToAmericanTitles = reverseDict(americanToBritishTitles);

class Translator {
  translate(text, locale) {
    if (locale !== 'american-to-british' && locale !== 'british-to-american') {
      return { error: 'Invalid value for locale field' };
    }

    const dict =
      locale === 'american-to-british'
        ? { ...americanOnly, ...americanToBritishSpelling }
        : { ...britishOnly, ...britishToAmericanSpelling };

    const titles =
      locale === 'american-to-british'
        ? americanToBritishTitles
        : britishToAmericanTitles;

    const timeRegex =
      locale === 'american-to-british'
        ? /\b([01]?\d|2[0-3]):([0-5]\d)\b/g
        : /\b([01]?\d|2[0-3])\.([0-5]\d)\b/g;

    const matchesMap = {};

    // 1. Cocokkan Gelar / Honorifik
    Object.entries(titles).forEach(([key, val]) => {
      const escapedKey = key.replace('.', '\\.');
      const regex = new RegExp(`(?<=^|\\s)${escapedKey}(?=\\s|$)`, 'gi');
      let match;
      while ((match = regex.exec(text)) !== null) {
        const original = match[0];
        const capitalized =
          original[0] === original[0].toUpperCase()
            ? val[0].toUpperCase() + val.slice(1)
            : val;
        matchesMap[original] = capitalized;
      }
    });

    // 2. Cocokkan Frasa & Kata (urutkan dari frasa terpanjang agar tidak tertimpa sebagian)
    const sortedKeys = Object.keys(dict).sort((a, b) => b.length - a.length);
    sortedKeys.forEach((key) => {
      const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(?<=^|[\\s.,!?;:"'(])${escapedKey}(?=$|[\\s.,!?;:"')])`, 'gi');
      let match;
      while ((match = regex.exec(text)) !== null) {
        const original = match[0];
        const replacement = dict[key];
        const capitalized =
          original[0] === original[0].toUpperCase() &&
          original.toLowerCase() !== original.toUpperCase()
            ? replacement[0].toUpperCase() + replacement.slice(1)
            : replacement;
        matchesMap[original] = capitalized;
      }
    });

    // 3. Cocokkan Format Waktu
    let timeMatch;
    while ((timeMatch = timeRegex.exec(text)) !== null) {
      const original = timeMatch[0];
      const replacement =
        locale === 'american-to-british'
          ? original.replace(':', '.')
          : original.replace('.', ':');
      matchesMap[original] = replacement;
    }

    if (Object.keys(matchesMap).length === 0) {
      return {
        text,
        translation: 'Everything looks good to me!'
      };
    }

    const combinedKeys = Object.keys(matchesMap)
      .sort((a, b) => b.length - a.length)
      .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|');

    const replaceRegex = new RegExp(
      `(?<=^|[\\s.,!?;:"'(])(${combinedKeys})(?=$|[\\s.,!?;:"')])`,
      'g'
    );

    const translated = text.replace(replaceRegex, (matched) => {
      const rep = matchesMap[matched];
      return `<span class="highlight">${rep}</span>`;
    });

    if (translated === text) {
      return {
        text,
        translation: 'Everything looks good to me!'
      };
    }

    return {
      text,
      translation: translated
    };
  }
}

module.exports = Translator;
