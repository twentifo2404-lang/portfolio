import { Anybody } from "next/font/google";

// One variable font does all the display type: its width axis runs from squeezed (50) to stretched (150).
// Defined once here, so the label's pages share a single copy of the font.
export const display = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--sg-display" });
