// A name as plain letters and digits, for searching (Roxanne, 10 Dec): "I need all special characters to be replaced by
// letters where we can. At least a part of the name, it should be searchable ... when they're letters, I need to be
// able to look for those letters." Players write their names with decorated letters (A҉c҉e҉, Ƙ ᗩ Ƭ, ⓪⓪⑦, ᴰⱽᴸ); this
// turns each letter that looks like a Latin letter into that letter and drops what is only drawing (hearts, cats,
// stars). The name shown on the page never changes: this is only what a search compares.

// Letters that look like Latin letters but that Unicode's own simplifying (NFKD) leaves as they are.
const LOOKALIKES: Record<string, string> = {
  // Small capitals and other phonetic letters.
  'ᴀ': 'a', 'ʙ': 'b', 'ᴄ': 'c', 'ᴅ': 'd', 'ᴇ': 'e', 'ꜰ': 'f', 'ɢ': 'g', 'ʜ': 'h', 'ɪ': 'i', 'ᴊ': 'j', 'ᴋ': 'k', 'ʟ': 'l',
  'ᴍ': 'm', 'ɴ': 'n', 'ᴏ': 'o', 'ᴘ': 'p', 'ǫ': 'q', 'ʀ': 'r', 'ꜱ': 's', 'ᴛ': 't', 'ᴜ': 'u', 'ᴠ': 'v', 'ᴡ': 'w', 'ʏ': 'y',
  'ᴢ': 'z', 'ɑ': 'a', 'ɐ': 'a', 'ɓ': 'b', 'ɔ': 'o', 'ɖ': 'd', 'ə': 'e', 'ɛ': 'e', 'ɠ': 'g', 'ɦ': 'h', 'ɨ': 'i', 'ɩ': 'i',
  'ɱ': 'm', 'ɲ': 'n', 'ŋ': 'n', 'ɵ': 'o', 'ʂ': 's', 'ʈ': 't', 'ʉ': 'u', 'ʋ': 'v', 'ʐ': 'z', 'ʑ': 'z', 'ɾ': 'r', 'ɹ': 'r',
  'ᵕ': 'u',
  // Latin letters with strokes or hooks.
  'ø': 'o', 'Ø': 'o', 'đ': 'd', 'Đ': 'd', 'ð': 'd', 'Ð': 'd', 'ł': 'l', 'Ł': 'l', 'ħ': 'h', 'Ħ': 'h', 'ı': 'i', 'ƚ': 'l',
  'ƙ': 'k', 'Ƙ': 'k', 'ƭ': 't', 'Ƭ': 't', 'ƈ': 'c', 'Ƈ': 'c', 'ƒ': 'f', 'Ƒ': 'f', 'ɍ': 'r', 'Ɍ': 'r', 'ɏ': 'y', 'Ɏ': 'y',
  'ƀ': 'b', 'Ƀ': 'b', 'ŧ': 't', 'Ŧ': 't', 'ƶ': 'z', 'Ƶ': 'z', 'ȥ': 'z', 'Ȥ': 'z', 'ɇ': 'e', 'Ɇ': 'e', 'ɉ': 'j', 'Ɉ': 'j',
  'ß': 'ss', 'æ': 'ae', 'Æ': 'ae', 'œ': 'oe', 'Œ': 'oe', 'þ': 'p', 'Þ': 'p', 'ƴ': 'y', 'Ƴ': 'y',
  // Greek letters used as Latin ones.
  'α': 'a', 'Α': 'a', 'β': 'b', 'Β': 'b', 'ε': 'e', 'Ε': 'e', 'η': 'n', 'Η': 'h', 'ι': 'i', 'Ι': 'i', 'κ': 'k', 'Κ': 'k',
  'Λ': 'a', 'μ': 'u', 'Μ': 'm', 'ν': 'v', 'Ν': 'n', 'ο': 'o', 'Ο': 'o', 'ρ': 'p', 'Ρ': 'p', 'σ': 'o', 'Σ': 'e', 'τ': 't',
  'Τ': 't', 'υ': 'u', 'Υ': 'y', 'χ': 'x', 'Χ': 'x', 'ω': 'w', 'Ω': 'o', 'Ζ': 'z', 'Δ': 'a', 'Π': 'n', 'θ': 'o', 'Θ': 'o',
  // Cyrillic letters used as Latin ones.
  'а': 'a', 'А': 'a', 'в': 'b', 'В': 'b', 'е': 'e', 'Е': 'e', 'ё': 'e', 'к': 'k', 'К': 'k', 'м': 'm', 'М': 'm', 'н': 'h',
  'Н': 'h', 'о': 'o', 'О': 'o', 'р': 'p', 'Р': 'p', 'с': 'c', 'С': 'c', 'т': 't', 'Т': 't', 'у': 'y', 'У': 'y', 'х': 'x',
  'Х': 'x', 'ѕ': 's', 'і': 'i', 'І': 'i', 'ј': 'j', 'Ј': 'j', 'ԁ': 'd', 'ԛ': 'q', 'ԝ': 'w', 'Я': 'r', 'я': 'r', 'И': 'n',
  'и': 'n', 'Л': 'n', 'п': 'n', 'Ц': 'u', 'ц': 'u', 'Ш': 'w', 'ш': 'w', 'Щ': 'w', 'щ': 'w', 'Ь': 'b', 'ь': 'b', 'З': 'e',
  'Ч': 'y', 'Ф': 'o', 'Д': 'a', 'Б': 'b', 'Г': 'r', 'Ж': 'x', 'Э': 'e', 'Ю': 'io',
  // Canadian syllabics and other scripts used as Latin letters in decorated names.
  'ᗩ': 'a', 'ᗅ': 'a', 'ᗷ': 'b', 'ᗸ': 'b', 'ᑕ': 'c', 'ᑢ': 'c', 'ᗪ': 'd', 'ᗞ': 'd', 'ᗴ': 'e', 'ᕮ': 'e', 'ᖴ': 'f', 'ᖵ': 'f',
  'ᘜ': 'g', 'ᕼ': 'h', 'ᓰ': 'i', 'ᓮ': 'i', 'ᒍ': 'j', 'ᒎ': 'j', 'ᛕ': 'k', 'ᖽ': 'k', 'ᒪ': 'l', 'ᒷ': 'l', 'ᗰ': 'm', 'ᘻ': 'm',
  'ᑎ': 'n', 'ᘉ': 'n', 'ᓍ': 'o', 'ᑭ': 'p', 'ᑫ': 'q', 'ᖇ': 'r', 'ᖆ': 'r', 'ᔕ': 's', 'ᓭ': 's', 'ᖶ': 't', 'ᑌ': 'u', 'ᑘ': 'u',
  'ᐯ': 'v', 'ᐺ': 'v', 'ᗯ': 'w', 'ᘺ': 'w', '᙭': 'x', 'ᖻ': 'y', 'ᘔ': 'z', 'Ꭺ': 'a', 'Ᏼ': 'b', 'Ꮯ': 'c', 'Ꭰ': 'd', 'Ꭼ': 'e',
  'Ꮐ': 'g', 'Ꮋ': 'h', 'Ꮖ': 'i', 'Ꭻ': 'j', 'Ꮶ': 'k', 'Ꮮ': 'l', 'Ꮇ': 'm', 'Ꮑ': 'n', 'Ꮎ': 'o', 'Ꮲ': 'p', 'Ꮢ': 'r',
  'Ꮪ': 's', 'Ꭲ': 't', 'Ꮩ': 'v', 'Ꮃ': 'w', 'Ꮍ': 'y', 'Ꮓ': 'z', 'ꓮ': 'a', 'ꓐ': 'b', 'ꓚ': 'c', 'ꓓ': 'd', 'ꓰ': 'e', 'ꓝ': 'f',
  'ꓖ': 'g', 'ꓧ': 'h', 'ꓲ': 'i', 'ꓙ': 'j', 'ꓗ': 'k', 'ꓡ': 'l', 'ꓟ': 'm', 'ꓠ': 'n', 'ꓑ': 'p', 'ꓣ': 'r', 'ꓢ': 's', 'ꓔ': 't',
  'ꓴ': 'u', 'ꓦ': 'v', 'ꓪ': 'w', 'ꓫ': 'x', 'ꓬ': 'y', 'ꓜ': 'z', 'ꍏ': 'a', 'ꌃ': 'b', 'ꏳ': 'c', 'ꀷ': 'd', 'ꏂ': 'e',
  'ꎇ': 'f', 'ꁅ': 'g', 'ꀍ': 'h', 'ꀤ': 'i', 'ꀭ': 'k', 'ꎭ': 'l', 'ꂵ': 'm', 'ꈤ': 'n', 'ꂦ': 'o', 'ꉣ': 'p', 'ꆰ': 'q', 'ꋪ': 'r',
  'ꌗ': 's', '꓄': 't', 'ꀎ': 'u', 'ꃴ': 'w', 'ꉧ': 'x', 'ꌩ': 'y', 'ꁴ': 'z', 'Ꮧ': 'a', 'ፈ': 'c', 'ጀ': 'x', 'ፚ': 'z',
  'Ꮴ': 'u', 'Ꮄ': 'l', 'Ꮭ': 'l', 'Ᏸ': 'b', 'Ꭾ': 'p', 'Ꮒ': 'h', 'Ꮥ': 's', 'Ꮦ': 't', 'Ꭹ': 'y',
  // Found by going through every name of the state (27 Dec, her: "santa daddy tif will not be found if I am looking for
  // tif or daddy?"): Śαηṭα ÐαԀԀყ Tıғ, Ҟ Ⱥ ꓅, ɢєтнѕємαηє, OĐΞNGłɆ, ꌚᎮꀤꎇ ꓄ꀤꎇ.
  'ғ': 'f', 'Ғ': 'f', 'є': 'e', 'Є': 'e', 'Ԁ': 'd', 'ҟ': 'k', 'Ҟ': 'k', 'ⱥ': 'a', 'Ⱥ': 'a', 'ყ': 'y', 'ꌚ': 's', 'ξ': 'e',
  'Ξ': 'e', '꓅': 't', 'Ꭶ': 's',
  // Chinese-looking characters used as Latin letters (Ꭶ乇ㄒ卄, 匚卂ㄒ 卂丂ㄒ尺ㄖ卩卄乇): only the ones seen in names, so
  // the characters of real Chinese names stay themselves.
  '乇': 'e', 'ㄒ': 't', '卄': 'h', '匚': 'c', '卂': 'a', '丂': 's', '尺': 'r', 'ㄖ': 'o', '卩': 'p',
};

// Letters and digits of other scripts that names use only as drawing: the wings around a name (ʚ Sams ɞ), a bear's or a
// cat's face (ʕ·ᴥ·ʔ, ᓚᘏᗢ), ribbons and hearts (୨୧, ღ, ෆ), an apostrophe inside a word (Gʻoat). Left out, like the hearts
// and stars that are not letters.
const DRAWING = new Set(['ʚ', 'ɞ', 'ʕ', 'ʔ', 'ᴥ', 'ᴗ', 'ʻ', 'ʼ', 'ᓚ', 'ᘏ', 'ᗢ', '୨', '୧', '໒', 'ෆ', 'ღ', 'ꈊ', 'ꇤ', 'ᰔ']);

const TO_LATIN = new Map<string, string>(Object.entries(LOOKALIKES));

// The name, lower case, with every letter turned into its plain Latin letter where one exists, and everything else that
// is not a letter or digit left out (spaces too, so "K A T" is found by "kat").
export function plainName(name: string): string {
  let plain = '';
  for (const character of Array.from(name.normalize('NFKD'))) {
    // A letter listed in one case only is found by its other case too (Ԁ by ԁ), so a capital can never be missed.
    const looksLike = TO_LATIN.get(character) ?? TO_LATIN.get(character.toLowerCase()) ?? TO_LATIN.get(character.toUpperCase());
    if (looksLike) { plain += looksLike; continue; }
    if (DRAWING.has(character)) continue;
    // Marks laid over a letter (the ҉ around Ace's letters, accents) are drawing, not letters.
    if (/\p{M}/u.test(character)) continue;
    if (/[\p{L}\p{N}]/u.test(character)) plain += character.toLowerCase();
  }
  return plain;
}

// A name as it is written on a map: every letter and digit at the normal size (Roxanne, 10 Dec: "ace is too big, izzy too
// small"): circled, raised, wide or styled letters and digits become their plain form (⓪ to 0, ᴵ to I), the marks laid
// over letters (the ҉ around Ace's) are left out, and other decorations stay as they are.
export function evenName(name: string): string {
  return Array.from(name.normalize('NFKC')).filter(character => !/\p{M}/u.test(character)).join('').replace(/\s+/g, ' ').trim();
}

// A name as the castle map writes it: its words without decoration. A word made only of symbols, small raised letters
// or circled numbers (⓪⓪⑦࿐ᴰⱽᴸ, °, ᵛᵛᶜ) is decoration and dropped; letters spaced apart (Ƙ ᗩ Ƭ) are joined into one
// word; an underscore or a dot between words is a space (Roxanne, 10 Dec: "You can drop the underscore ... it can be
// just Boss Tiger"). The words that are left are never dropped (DVL Baby keeps both).
export function mapWords(name: string): string[] {
  const unmarked = Array.from(name).filter(character => !/\p{M}/u.test(character)).join('');
  const words = unmarked.split(/[\s_.]+/u).filter(word => /[\p{Lu}\p{Ll}\p{Lt}\p{Lo}\p{Nd}]/u.test(word));
  // A run of words of one letter each is one word spelled apart.
  const joined: string[] = [];
  let spelled = '';
  for (const word of words) {
    if (Array.from(word).length === 1) { spelled += word; continue; }
    if (spelled) { joined.push(spelled); spelled = ''; }
    joined.push(word);
  }
  if (spelled) joined.push(spelled);
  const even = joined.map(word => evenName(word)).filter(Boolean);
  return even.length ? even : [evenName(name)];
}
