const WHITESPACE = /\s+/
const LINE_BREAK = /\r?\n/

function splitLongWord(word: string, width: number): string[] {
  const chunks: string[] = []
  for (let start = 0; start < word.length; start += width) {
    chunks.push(word.slice(start, start + width))
  }
  return chunks
}

function wrapParagraph(paragraph: string, width: number): string[] {
  const words = paragraph.split(WHITESPACE).filter((word) => word !== "")
  const lines: string[] = []
  let current = ""
  for (const word of words.flatMap((candidate) => splitLongWord(candidate, width))) {
    const joined = current === "" ? word : `${current} ${word}`
    if (joined.length <= width) {
      current = joined
      continue
    }
    lines.push(current)
    current = word
  }
  return current === "" ? lines : [...lines, current]
}

// Word wrap that never returns a line longer than `width`: thermal printers would otherwise
// break mid-word or, on some firmware, drop the rest of the line.
export function wrapText(text: string, width: number): string[] {
  return text.split(LINE_BREAK).flatMap((paragraph) => wrapParagraph(paragraph, width))
}
