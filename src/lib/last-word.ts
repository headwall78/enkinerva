/** Splits a text before its last word, so an arrow can be kept on the same line as that word. */
export function splitLastWord(text: string): [start: string, last: string] {
  const trimmed = text.trimEnd();
  const at = trimmed.lastIndexOf(" ") + 1;
  return [trimmed.slice(0, at), trimmed.slice(at)];
}
