import { STEPS, type StepId } from './state';

/** 'duello' satırları Bilgelik Arenası'nda sorulur. */
export type Section = StepId | 'duello';

export interface Question {
  step: Section;
  text: string;
  options: string[];
  answer: number;
  hints: string[];
  explanation: string;
}

/** Excel dosyayı UTF-8 yerine Windows-1254 kaydetmiş olabilir. */
export function decodeCsv(bytes: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1254').decode(bytes);
  }
}

function parseRows(text: string): { line: number; cells: string[] }[] {
  const head = text.split('\n', 1)[0];
  const sep = head.includes(';') ? ';' : ',';
  const rows: { line: number; cells: string[] }[] = [];
  let cells: string[] = [];
  let cell = '';
  let quoted = false;
  let line = 1;
  let start = 1;
  const endRow = () => {
    cells.push(cell.trim());
    if (cells.some(Boolean)) rows.push({ line: start, cells });
    cells = [];
    cell = '';
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '\n') line++;
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === sep) { cells.push(cell.trim()); cell = ''; }
    else if (c === '\n') { endRow(); start = line; }
    else if (c !== '\r') cell += c;
  }
  endRow();
  return rows;
}

export function parseQuestions(raw: string): { questions: Question[]; errors: string[] } {
  const [head, ...rows] = parseRows(raw.replace(/^\uFEFF/, ''));
  const questions: Question[] = [];
  const errors: string[] = [];
  const col = (cells: string[], name: string) => cells[head.cells.indexOf(name)] ?? '';
  for (const { line, cells } of rows) {
    const name = col(cells, 'bolum');
    const step: Section | undefined = name === 'duello' ? name : STEPS.find((s) => s.id === name)?.id;
    const options = ['a', 'b', 'c'].map((k) => col(cells, k));
    const answer = ['A', 'B', 'C'].indexOf(col(cells, 'dogru').toUpperCase());
    const text = col(cells, 'soru');
    if (!step || !text || options.some((o) => !o) || answer < 0) {
      errors.push(`sorular.csv, satır ${line}: bölüm, soru, şıklar veya doğru cevap (A/B/C) hatalı`);
      continue;
    }
    questions.push({
      step, text, options, answer,
      hints: [col(cells, 'ipucu1'), col(cells, 'ipucu2')].filter(Boolean),
      explanation: col(cells, 'aciklama'),
    });
  }
  return { questions, errors };
}

export async function loadQuestions(): Promise<Question[]> {
  const res = await fetch(`${import.meta.env.BASE_URL}icerik/sorular.csv`, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`sorular.csv açılamadı (${res.status})`);
  const { questions, errors } = parseQuestions(decodeCsv(new Uint8Array(await res.arrayBuffer())));
  errors.forEach((e) => console.warn(e));
  return questions;
}
