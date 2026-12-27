// The name search (src/ui/plain-name.ts), run on every build: a decorated name is found by its plain words
// (27 Dec 2026: "tif" and "daddy" did not find Śαηṭα ÐαԀԀყ Tıғ).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plainName } from '../src/ui/plain-name.ts';

const finds = (typed: string, name: string) => plainName(name).includes(plainName(typed));

test('decorated names are found by their plain words', () => {
  const cases: [string, string[]][] = [
    ['Śαηṭα ÐαԀԀყ Tıғ', ['santa', 'daddy', 'tif', 'Santa Daddy Tif']],
    ['вαву тιғ', ['baby', 'tif']],
    ['ɪᴛᴛʏ ʙɪᴛᴛʏ T I Ғ', ['itty', 'bitty', 'tif']],
    ['ꌚᎮꀤꎇ ꓄ꀤꎇ', ['spif', 'tif']],
    ['Ҟ Ⱥ ꓅ˢ ᵇᵃᵇʸᴰᵒᵐ¹', ['kat', 'baby']],
    ['Ƙ ᗩ Ƭ ᓚᘏᗢ', ['kat']],
    ['ɢєтнѕємαηє ×͜×', ['gethsemane']],
    ['Ꭶ乇ㄒ卄', ['seth']],
    ['匚卂ㄒ 卂丂ㄒ尺ㄖ卩卄乇', ['cat', 'catastrophe']],
    ['Ť ĥ ę Gʻ ø å Ťᵀᴹ', ['the', 'goat']],
    ['°˖˚ʚ Sams ɞ˚˖', ['sams']],
    ['A҉c҉e҉⓪⓪⑦࿐ᴰⱽᴸ', ['ace', '007', 'dvl']]
  ];
  for (const [name, typed] of cases) for (const word of typed) assert.ok(finds(word, name), `"${word}" does not find ${name} (${plainName(name)})`);
});

test('a letter listed in one case is read in the other', () => {
  assert.equal(plainName('Ԁ'), 'd');
  assert.equal(plainName('ԁ'), 'd');
  assert.equal(plainName('Ғ'), plainName('ғ'));
});

test('only drawing is left out: real names in other scripts stay searchable by their own letters', () => {
  for (const name of ['喵喵喵~小花貓', 'にゃも', '막장', 'ज़हर']) assert.ok(plainName(name).length > 0 && finds(name, name), name);
  assert.equal(plainName('ʚɞ ʕ·ᴥ·ʔ ୨୧ ღ'), '');
  assert.ok(!finds('w', '小山'), 'a Chinese character must not turn into a Latin letter by accident');
});
