// The same word typed different ways: without marks, with any hamza, any case.
export const plain = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064B-\u0655\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
