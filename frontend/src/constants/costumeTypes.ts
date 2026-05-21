// Constants for costume types and genders

export enum CostumeGender {
  BAIAT = "Baiat",
  FATA = "Fata",
  UNIVERSAL = "Universal",
}

export enum CostumeType {
  // COSTUME Banat
  RESITA = "Costum Resita",
  LUNCANI = "Costum Luncani",
  ALMAJ = "Costum Almaj",
  BANAT_NOU_VECHI = "Costum Banat Nou/Vechi",
  BANAT_NOU_NEGRU = "Costum Banat Nou Negru",
  // COSTUME Zone
  OLTENIA = "Costum Oltenia",
  MUNTENIA = "Costum Muntenia",
  DOBROGEA = "Costum Dobrogea",
  MOLDOVA = "Costum Moldova",
  NASAUD = "Costum Nasaud",
  BIHOR = "Costum Bihor",
}

export const COSTUME_CODE_MAP: Record<string, CostumeType> = {
  RES: CostumeType.RESITA,
  LUN: CostumeType.LUNCANI,
  ALM: CostumeType.ALMAJ,
  BNV: CostumeType.BANAT_NOU_VECHI,
  BNN: CostumeType.BANAT_NOU_NEGRU,
  OLT: CostumeType.OLTENIA,
  MUN: CostumeType.MUNTENIA,
  DOB: CostumeType.DOBROGEA,
  MOL: CostumeType.MOLDOVA,
  NAS: CostumeType.NASAUD,
  BIH: CostumeType.BIHOR,
};

export const GENDER_CODE_MAP: Record<string, CostumeGender> = {
  "1": CostumeGender.BAIAT,
  "2": CostumeGender.FATA,
};

export const COSTUME_TYPE_MAP: Record<string, string> = {
  "00": "Costum Complet",
  "01": "Albituri",
  "02": "Accesorii",
};
