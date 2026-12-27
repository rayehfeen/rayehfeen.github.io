// Ready emails, filled from the card. Names stay as blanks: the app does not know them and never asks.
import { MAJORS } from './majors.js';
import { toHer } from './her.js';
import { keyOf, isIntern } from './years.js';

const date = (iso, lang) => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso.slice(0, 10)));
const YEAR_EN = { prep: 'preparatory', 1: 'first', 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth' };
const YEAR_AR = { prep: 'سنة إعدادي', 1: 'سنة أولى', 2: 'سنة تانية', 3: 'سنة تالتة', 4: 'سنة رابعة', 5: 'سنة خامسة', 6: 'سنة ساتة', intern: 'سنة الامتياز', intern1: 'أول سنة امتياز', intern2: 'تاني سنة امتياز' };

export function whoIs(card, lang) {
  const major = card.major && card.major !== 'other' ? MAJORS.get(card.major)[lang] : lang === 'ar' ? '[تخصصك]' : '[your major]';
  if (lang === 'ar') {
    if (card.level === 'master') return `طالب ماجستير، ${major}`;
    if (card.level === 'phd') return `طالب دكتوراه، ${major}`;
    if (card.level === 'graduate') return `خريج، ${major}`;
    if (card.level === 'mastered') return `معايا ماجستير، ${major}`;
    return `${major}، ${YEAR_AR[keyOf(card)] ?? 'سنة [سنتك]'}`;
  }
  if (isIntern(card)) return `student in the compulsory internship year of ${major}`;
  const level = { master: "master's student", phd: 'PhD student', graduate: 'graduate', mastered: "master's graduate" }[card.level] ?? `${YEAR_EN[keyOf(card)] ?? '[your year]'}-year bachelor's student`;
  return `${level} in ${major}`;
}

function unclear(rule, card) {
  const major = MAJORS.get(card.major)?.en ?? '[your major]';
  if (isIntern(card) && ['degree', 'level'].includes(rule.kind)) return 'I have finished the study years of my degree and I am now in the compulsory internship that follows them in Egypt. Do you accept applicants at this stage?';
  return {
    major: `My major is ${major}. Your page does not say clearly whether it is accepted. Am I eligible to apply?`,
    gpa: `My grade is ${card.gpa ? `${card.gpa.value} out of ${card.gpa.scale}` : '[your grade]'}. Does it meet your minimum of ${rule.min} out of ${rule.scale}?`,
    year: card.prep ? `My degree starts with a preparatory year, so this is my year ${card.year} at university although it is called ${YEAR_EN[keyOf(card)]} year. Does the preparatory year count towards your minimum of year ${rule.min}?` : '',
    level: 'Could you tell me whether applicants at my stage of study are eligible?',
    confirm: rule.text ? `I would like to check one point before I apply: "${rule.text.en}". Could you tell me exactly what you need from me or my university?` : '',
  }[rule.kind] || 'Could you confirm whether I am eligible to apply?';
}

/** @returns {{subject, body}} her: write the Arabic ones in a woman's voice */
export function letterFor(kind, about) {
  const letter = write(kind, about);
  // A letter speaks about its writer in the same words the app uses to speak to them, except where it addresses the professor.
  return about.lang === 'ar' && about.her && kind !== 'programme' ? { ...letter, body: letter.body.replace(/(?<![\u0621-\u064A])(و?)(طالب|خريج|محتاج|عايز)(?![\u0621-\u064A])/g, (word) => toHer(word)) } : letter;
}

function write(kind, { programme, card, paper, rule, lang }) {
  const name = programme.name[lang];
  if (kind === 'recommendation') {
    const by = paper?.by ?? programme.deadline;
    if (lang === 'ar') {
      return {
        subject: `طلب جواب توصية: ${programme.name.en}`,
        body: `دكتور [اسم الدكتور]، السلام عليكم،\n\nأنا [اسمك]، ${whoIs(card, 'ar')}، ودرست مع حضرتك [اسم المادة].\n\nبقدّم على ${name}، ومحتاج جواب توصية${by ? ` قبل ${date(by, 'ar')}` : ''}. هل حضرتك تقدر تكتبه؟\n\nعشان أسهّل على حضرتك، مرفق الـCV وبيان الدرجات، وده لينك البرنامج:\n${programme.apply}\n\nوحاجات عملتها مع حضرتك ممكن تفيد في الجواب:\n١. [حاجة عملتها]\n٢. [حاجة عملتها]\n٣. [حاجة عملتها]\n\nشكرًا لوقت حضرتك،\n[اسمك]`,
      };
    }
    return {
      subject: `Recommendation letter for ${name}`,
      body: `Dear Professor [name],\n\nI am [your name], a ${whoIs(card, 'en')}. I took [course name] with you.\n\nI am applying to ${name} and need a recommendation letter${by ? ` by ${date(by, 'en')}` : ''}. Would you be willing to write one for me?\n\nTo make it easier, I have attached my CV and transcript. The programme page is here:\n${programme.apply}\n\nThings from my work with you that may help:\n1. [something you did]\n2. [something you did]\n3. [something you did]\n\nThank you for your time,\n[your name]`,
    };
  }
  if (kind === 'university') {
    if (lang === 'ar') {
      return {
        subject: `اتفاقية تدريب مع ${programme.host}`,
        body: `السلام عليكم،\n\nأنا [اسمك]، ${whoIs(card, 'ar')}.\n\nعايز أقدّم على ${name}، والبرنامج بيطلب اتفاقية تدريب (Learning Agreement) ممضية من الجامعة.\n\nممكن أعرف:\n١. مين المسؤول عن إمضاء الاتفاقية؟\n٢. إيه الورق المطلوب مني؟\n٣. بتاخد وقت قد إيه؟\n\nلينك البرنامج:\n${programme.apply}\n\nشكرًا لحضرتكم،\n[اسمك]`,
      };
    }
    return {
      subject: `Learning agreement with ${programme.host}`,
      body: `Hello,\n\nI am [your name], a ${whoIs(card, 'en')}.\n\nI would like to apply to ${name}. It needs a learning agreement signed by our university.\n\nCould you tell me:\n1. Who signs it?\n2. Which papers do you need from me?\n3. How long does it take?\n\nThe programme page:\n${programme.apply}\n\nThank you,\n[your name]`,
    };
  }
  return {
    subject: `Question about eligibility: ${programme.name.en}`,
    body: `Hello,\n\nMy name is [your name]. I am a ${whoIs(card, 'en')}${card.study ? `, studying in ${new Intl.DisplayNames('en', { type: 'region' }).of(card.study)}` : ''}.\n\nI would like to apply to ${programme.name.en}. ${unclear(rule ?? {}, card)}\n\nThank you for your help,\n[your name]`,
  };
}

/** A complete question the student can paste into ChatGPT, Gemini or Claude. */
export function questionForAi({ programme, card, question, result, lang }) {
  const facts = result.rules.map((r) => `- ${r.rule.quote ? `"${r.rule.quote}"` : r.rule.text?.en ?? `${r.rule.kind} ${r.rule.min ?? ''}`.trim()} -> ${{ met: 'I meet this', unmet: 'I do not meet this', ask: 'unclear', card: 'I have not said yet', note: 'to remember' }[r.state]}`);
  const papers = result.papers.map((p) => `- ${p.id}${p.n ? ` ${p.n}` : ''}: ${{ have: 'ready', missing: 'missing', later: 'needed only after acceptance', optional: 'optional' }[p.state]}`);
  return [
    `I am a ${whoIs(card, 'en')} applying to ${programme.name.en} (${programme.host}).`,
    `Official page: ${programme.apply}`,
    programme.deadline ? `Deadline: ${date(programme.deadline, 'en')}` : 'No fixed deadline.',
    `\nWhat their page asks for:\n${facts.join('\n') || '- nothing listed'}`,
    papers.length ? `\nMy papers:\n${papers.join('\n')}` : '',
    `\nMy question: ${question}`,
    `\nUse only the facts above and the official page. If something is not stated there, say so. Do not decide whether I will be accepted. ${lang === 'ar' ? 'Answer in simple Egyptian Arabic.' : 'Answer in plain English.'}`,
  ].filter(Boolean).join('\n');
}
