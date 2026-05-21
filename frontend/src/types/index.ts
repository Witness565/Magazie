export type User = {
    Id: number;
    NumeUtilizator: string;
    Rol: string;
}

export type Profil = {
    Id: number;
    UtilizatorId: number;
    Nume: string;
    Prenume: string;
    Email: string;
    Telefon: string;
    TipUtilizator: string;
    NumarCostum: number;
}

export type ArticolScanat = {
    Id: string;
    Nume?: string;
    Numar?: number;
    Gen?: string;
    TipCostum?: string;
}

export type Articol = {
    Id: string;
    Nume: string;
    Numar: number;
    Gen: string;
    Status: string;
    DataActualizare: string;
    Observatii?: string | null;
}

export type Imprumut = {
    Id: number;
    ImprumutatDeNume: string;
    ImprumutatDePrenume: string;
    ArticolId?: string;
    ArticolNume: string;
    ArticolNumar: number;
    ArticolGen?: string;
    DataImprumut: string;
    DataPredare: string | null;
    PredatDeNume: string | null;
    PredatDePrenume: string | null;
    Status: string;
}

export type CreateImprumutRequest = {
    profilId: number;
    articole: ArticolScanat[];
}

export type ArticolValidation = {
    Id: string;
    Status: string;
    ImprumutatDe: string | null;
}

export type PredareArticolValidation = {
    Id: string;
    Status: string;
    ImprumutatDe: string | null;
    ImprumutatDeId: number | null;
    DataImprumut: string | null;
}

export type AuditItem = {
    articolId: string;
    dataImprumut: string;
}

export type CreatePredareRequest = {
    predatDeId: number;
    normalReturns?: string[];
    auditItems?: AuditItem[];
}

export type LoginRequest = {
    username: string;
    password: string;
}

export type LoginResponse = {
    token: string;
    role: string;
}
