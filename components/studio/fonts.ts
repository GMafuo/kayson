import { Anton, Archivo } from "next/font/google";

export const anton = Anton({ variable: "--font-anton", subsets: ["latin"], weight: "400" });

// Large et grasse, comme le « DEMAIN » du livre.
export const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
