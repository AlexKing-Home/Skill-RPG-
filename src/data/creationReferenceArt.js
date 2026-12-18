import { asset } from "./assets.js";

// The user-approved creation mockups are source atlases. Only independently
// bounded visual components are displayed; gameplay content is rendered live.
const female = { src: asset("/ui/creation/female-reference.webp"), width: 967, height: 1536 };
const male = { src: asset("/ui/creation/male-reference.webp"), width: 995, height: 1581 };
const selected = { src: asset("/ui/creation/selected-reference.webp"), width: 995, height: 1581 };
const slice = (sheet, x, y, w, h) => ({ ...sheet, x, y, w, h });

export const creationArt = {
  header: slice(female, 0, 0, 967, 188),
  nickname: slice(female, 32, 189, 903, 78),
  gender: {
    female: slice(female, 33, 281, 902, 88),
    male: slice(male, 33, 289, 929, 86),
  },
  heading: slice(female, 99, 378, 769, 37),
  submit: slice(female, 34, 1316, 897, 92),
  back: slice(female, 34, 1424, 897, 82),
  bottom: slice(female, 0, 1509, 967, 27),
  divider: slice(female, 738, 560, 205, 15),
  frames: {
    upper: slice(female, 282, 428, 225, 434),
    upperSelected: slice(female, 20, 424, 265, 442),
    lower: slice(female, 31, 871, 335, 425),
    lowerSelected: slice(selected, 22, 886, 353, 440),
    detail: slice(female, 719, 434, 239, 669),
  },
  footer: {
    normal: slice(female, 304, 805, 188, 41),
    selected: slice(female, 46, 803, 214, 42),
  },
  sigil: {
    swordsman: slice(female, 134, 446, 43, 42),
    spearman: slice(female, 376, 447, 42, 41),
    assassin: slice(female, 594, 446, 44, 43),
    katana: slice(female, 76, 888, 52, 49),
    rapier: slice(female, 415, 888, 52, 50),
  },
  portraits: {
    "female-swordsman": slice(female, 39, 510, 230, 295),
    "female-spearman": slice(female, 296, 511, 199, 294),
    "female-assassin": slice(female, 525, 509, 178, 296),
    "female-katana": slice(female, 44, 943, 311, 296),
    "female-rapier": slice(female, 383, 942, 307, 297),
    "male-swordsman": slice(male, 39, 526, 236, 300),
    "male-spearman": slice(male, 305, 524, 205, 302),
    "male-assassin": slice(male, 539, 524, 183, 303),
    "male-katana": slice(male, 44, 970, 318, 293),
    "male-rapier": slice(male, 391, 971, 318, 292),
  },
};

export function getCreationPortrait(skinId) {
  return creationArt.portraits[skinId];
}
