// Font A on the 58 mm POS58C3 (encoder profile `pos-5890`): 32 columns of 12x24 dots.
export const TICKET_CHARS_PER_LINE = 32
// Double width halves the columns.
export const TICKET_LARGE_CHARS_PER_LINE = 16
// Blank lines after the last text so it clears the tear bar.
export const TICKET_TEAR_FEED_LINES = 3
const TICKET_SEPARATOR_CHAR = "-"
export const TICKET_SEPARATOR_LINE = TICKET_SEPARATOR_CHAR.repeat(TICKET_CHARS_PER_LINE)
export const TICKET_ITEM_INDENT = "  "
// At least one space between a label and its amount on the same line.
export const TICKET_PAIR_MIN_GAP = 1
