export interface DatabaseProperties {
    properties: string[];
}

export interface DatabaseEntry {
    name: string;
    [key: string]: any;
}

export interface DatabaseStructure {
    [dbName: string]: DatabaseProperties;
}