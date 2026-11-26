import narration from "./narration.json";
import { cueAt } from "./lib/script";

/** 台本（narration.json）の せりふが はじまる フレーム。絵の うごきを せりふに あわせる ために つかう */
export const at = (id: string): number => cueAt(narration, id);
