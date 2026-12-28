import { findNodeAtLocation, parseTree, type Node } from 'jsonc-parser';
import type { z } from 'zod';
import { malformedMarkup, termKeys } from '../lib/markup';
import { audioSchema, glossarySchema, helpSchema, staveSchema, tocSchema, type Stave } from './schema';

export interface ContentError {
  file: string;
  line: number;
  message: string;
}

type Path = (string | number)[];

function lineOf(text: string, tree: Node | undefined, path: Path): number {
  let node = tree && findNodeAtLocation(tree, path);
  // Gå oppover til en sti som finnes (f.eks. når et felt mangler helt).
  for (let p = path.slice(); !node && p.length > 0;) {
    p = p.slice(0, -1);
    node = tree && findNodeAtLocation(tree, p);
  }
  const offset = node?.parent?.type === 'property' ? node.parent.offset : (node?.offset ?? 0);
  return text.slice(0, offset).split('\n').length;
}

function check<T>(file: string, text: string, schema: z.ZodType<T>, errors: ContentError[]): T | undefined {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (e) {
    errors.push({ file, line: 1, message: `ugyldig JSON: ${(e as Error).message}` });
    return undefined;
  }
  const tree = parseTree(text);
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  for (const issue of result.error.issues) {
    const path = issue.path.filter((p): p is string | number => typeof p !== 'symbol');
    errors.push({
      file,
      line: lineOf(text, tree, path),
      message: `${path.join('.') || '(rot)'}: ${issue.message}`,
    });
  }
  return undefined;
}

/**
 * Validerer alt innhold. `files` er filsti → rå JSON-tekst.
 * Forventer `glossary.json`, `staves.json` og `staves/stave-N.json`.
 */
export function validateContent(files: Record<string, string>): ContentError[] {
  const errors: ContentError[] = [];
  const entries = Object.entries(files);
  const find = (suffix: string) => entries.find(([f]) => f.endsWith(suffix));

  const glossaryFile = find('glossary.json');
  const glossary = glossaryFile && check(glossaryFile[0], glossaryFile[1], glossarySchema, errors);
  const tocFile = find('/staves.json');
  if (tocFile) check(tocFile[0], tocFile[1], tocSchema, errors);

  const used = new Set<string>();
  const staves = new Map<number, Stave>();
  for (const [file, text] of entries.filter(([f]) => /staves\/stave-\d+\.json$/.test(f))) {
    const stave = check(file, text, staveSchema, errors);
    if (!stave) continue;
    staves.set(stave.number, stave);
    const tree = parseTree(text);
    const expected = Number(/stave-(\d+)\.json$/.exec(file)?.[1]);
    if (stave.number !== expected)
      errors.push({
        file,
        line: lineOf(text, tree, ['number']),
        message: `number er ${stave.number}, men filen heter stave-${expected}`,
      });

    const ids = new Set<string>();
    stave.sections.forEach((section, si) => {
      if (ids.has(section.id))
        errors.push({
          file,
          line: lineOf(text, tree, ['sections', si, 'id']),
          message: `seksjons-id «${section.id}» er brukt før`,
        });
      ids.add(section.id);
      section.illustrations?.forEach((ill, ii) => {
        if (ill.at > section.paragraphs.length)
          errors.push({
            file,
            line: lineOf(text, tree, ['sections', si, 'illustrations', ii, 'at']),
            message: `illustrasjonen «${ill.file}» står foran avsnitt ${ill.at}, men seksjonen har bare ${section.paragraphs.length}`,
          });
      });
      section.paragraphs.forEach((p, pi) => {
        const line = lineOf(text, tree, ['sections', si, 'paragraphs', pi]);
        for (const bad of malformedMarkup(p))
          errors.push({ file, line, message: `ødelagt ordliste-markup: ${bad}` });
        for (const key of termKeys(p)) {
          used.add(key);
          if (glossary && !(key in glossary))
            errors.push({ file, line, message: `ordliste-nøkkelen «${key}» finnes ikke i glossary.json` });
        }
      });
    });
  }

  for (const [file, text] of entries.filter(([f]) => /audio\/stave-\d+\.json$/.test(f))) {
    const audio = check(file, text, audioSchema, errors);
    if (!audio) continue;
    const tree = parseTree(text);
    const at = (path: (string | number)[]) => lineOf(text, tree, path);
    const stave = staves.get(audio.number);
    const count = stave?.sections.reduce((n, s) => n + s.paragraphs.length, 0);
    if (!stave) errors.push({ file, line: at(['number']), message: `stave ${audio.number} finnes ikke` });
    else if (audio.starts.length !== count)
      errors.push({
        file,
        line: at(['starts']),
        message: `starts har ${audio.starts.length} tider, men staven har ${count} avsnitt`,
      });
    audio.starts.forEach((t, i) => {
      if ((i > 0 && t < audio.starts[i - 1]!) || t >= audio.duration)
        errors.push({
          file,
          line: at(['starts', i]),
          message: `starttiden ${t} for avsnitt ${i + 1} er i feil rekkefølge eller etter slutten`,
        });
    });
  }

  for (const [file, text] of entries.filter(([f]) => /help\/stave-\d+\.json$/.test(f))) {
    const help = check(file, text, helpSchema, errors);
    if (!help) continue;
    const tree = parseTree(text);
    const ids = new Set(
      staves.get(help.number)?.sections.flatMap((s) => s.paragraphs.map((_, i) => `${s.id}-${i + 1}`)),
    );
    for (const id of Object.keys(help.paragraphs))
      if (!ids.delete(id))
        errors.push({
          file,
          line: lineOf(text, tree, ['paragraphs', id]),
          message: `avsnittet «${id}» finnes ikke i stave ${help.number}`,
        });
    for (const id of ids)
      errors.push({
        file,
        line: lineOf(text, tree, ['paragraphs']),
        message: `avsnittet «${id}» mangler norsk oversettelse`,
      });
  }

  if (glossary && glossaryFile) {
    const tree = parseTree(glossaryFile[1]);
    for (const key of Object.keys(glossary))
      if (!used.has(key))
        errors.push({
          file: glossaryFile[0],
          line: lineOf(glossaryFile[1], tree, [key]),
          message: `ordliste-nøkkelen «${key}» brukes ikke i noen stave`,
        });
  }
  return errors;
}

export function formatErrors(errors: ContentError[]): string {
  return errors.map((e) => `${e.file}:${e.line}  ${e.message}`).join('\n');
}
