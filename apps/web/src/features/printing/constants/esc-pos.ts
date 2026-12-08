// The POS58C3 is a generic 58 mm ESC/POS clone; the encoder's POS-5890 profile shares its
// 32-column Font A and its ESC t table (ADR 0001).
export const ESC_POS_PRINTER_MODEL = "pos-5890"

// CP850 (ESC t 2) has á é í ó ú ü ñ Ñ ¿ ¡ and ·, and is the table generic clones most often
// support. ADR 0001 leaves the final choice to the hardware run: change only this constant.
export const ESC_POS_CODE_PAGE = "cp850"

export const ESC_POS_NORMAL_SCALE = 1
export const ESC_POS_LARGE_SCALE = 2

// The logo is already 1-bit, so a plain threshold keeps every dot exactly as drawn.
export const ESC_POS_LOGO_DITHER = "threshold"
