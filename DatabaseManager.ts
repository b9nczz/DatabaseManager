import { system, world } from "@minecraft/server";
import { DatabaseEntry, DatabaseStructure } from "../interfaces/database.js";

let properties: DatabaseStructure = {};

export class Database {
    private name: string;

    constructor(name: string) {
        this.name = name;
        system.run(() => {
            const getDatabases = world.getDynamicPropertyIds();
            if (getDatabases) {
                getDatabases.forEach((p) => {
                    const split = p.split(":");
                    if (split[0] === this.name) {
                        if (!properties[this.name]) {
                            properties[this.name] = {
                                properties: [p],
                            };
                        } else {
                            properties[this.name].properties.push(p);
                        }
                    }
                });
            }

            if (!properties[this.name]) {
                properties[this.name] = {
                    properties: [],
                };
            }

            if (!properties[this.name].properties) {
                properties[this.name] = {
                    properties: [],
                };
            }
        });
    }

    set(property: string, value: any): void {
        world.setDynamicProperty(
            `${this.name}:${property}`,
            JSON.stringify(value),
        );
        if (
            properties[this.name].properties.find(
                (c) => c.split(":")[1] === property,
            )
        )
            return;
        properties[this.name].properties.push(`${this.name}:${property}`);
    }

    get(property: string): any {
        const value = world.getDynamicProperty(`${this.name}:${property}`);
        return value === undefined ? undefined : JSON.parse(value as any);
    }

    delete(property: string): void {
        const find = properties[this.name].properties.find(
            (c) => c.split(":")[1] === property,
        );
        if (find) {
            const index = properties[this.name].properties.indexOf(find);
            world.setDynamicProperty(find, undefined);
            properties[this.name].properties.splice(index, 1);
        }
    }

    clearAll(): void {
        const propertiesToClear = properties[this.name].properties;
        propertiesToClear.forEach((p) => {
            world.setDynamicProperty(p, undefined);
        });
        properties[this.name].properties = [];
    }

    update(property: string, newValue: any): void {
        const currentValue = this.get(property);
        let updatedValue: any;

        if (currentValue === undefined) {
            updatedValue = newValue;
        } else {
            updatedValue =
                typeof currentValue === "object" && typeof newValue === "object"
                    ? { ...currentValue, ...newValue }
                    : Array.isArray(currentValue) && Array.isArray(newValue)
                        ? [...currentValue, ...newValue]
                        : newValue;
        }

        world.setDynamicProperty(
            `${this.name}:${property}`,
            JSON.stringify(updatedValue),
        );
    }

    static clearAllDatabases(): void {
        properties = {};
        world.getDynamicPropertyIds().forEach((prop) => {
            world.setDynamicProperty(prop, undefined);
        });
        world.clearDynamicProperties();
    }

    keys(): string[] {
        return properties[this.name]?.properties.map((p) => p.split(":")[1]) || [];
    }

    size(): number {
        return properties[this.name]?.properties.length || 0;
    }

    entries(): Record<string, any> {
        const result: Record<string, any> = {};
        this.keys().forEach((key) => {
            result[key] = this.get(key);
        });
        return result;
    }

    getAll(): DatabaseEntry[] {
        if (!properties[this.name]?.properties) return [];
        return properties[this.name].properties.map((p) => {
            const key = p.split(":")[1];
            const value = this.get(key);
            return { name: key, ...value };
        });
    }

    has(property: string): boolean {
        return (
            properties[this.name]?.properties.some(
                (p) => p.split(":")[1] === property,
            ) && world.getDynamicProperty(`${this.name}:${property}`) !== undefined
        );
    }
    
    sendLogs(): void {
        const logs = Object.fromEntries(
            Object.entries(properties).map(([dbName, dbProps]) => [
                dbName,
                dbProps.properties.map((prop) => ({
                    [prop.split(":")[1]]: JSON.parse(
                        //@ts-ignore
                        world.getDynamicProperty(prop) || "null",
                    ),
                })),
            ]),
        );
        world.sendMessage(JSON.stringify(logs, null, 2));
    }

    static sendAllDatabases(): void {
        if (!properties || Object.keys(properties).length === 0) {
            world.sendMessage("Aucune base de données trouvée.");
            return;
        }

        const allData: Record<string, Record<string, any>> = {};

        for (const dbName in properties) {
            allData[dbName] = {};

            properties[dbName].properties.forEach((propKey) => {
                const propertyName = propKey.split(":")[1];
                const valueStr = world.getDynamicProperty(propKey);
                let value: any = null;
                try {
                    //@ts-ignore
                    value = valueStr ? JSON.parse(valueStr) : null;
                } catch {
                    value = valueStr;
                }
                allData[dbName][propertyName] = value;
            });
        }

        world.sendMessage(JSON.stringify(allData, null, 2));
    }
}