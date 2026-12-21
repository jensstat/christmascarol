import { findNodeAtLocation, parseTree, type Node } from 'jsonc-parser';
import type { z } from 'zod';
import { malformedMarkup, termKeys } from '../lib/markup';
import { glossarySchema, staveSchema, tocSchema } from './schema';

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
  for (const [file, text] of entries.filter(([f]) => /stave-\d+\.json$/.test(f))) {
    const stave = check(file, text, staveSchema, errors);
    if (!stave) continue;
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
        if (ill.at >= section.paragraphs.length)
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
