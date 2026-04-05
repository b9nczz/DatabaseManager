# DatabaseManager

A lightweight database manager for Minecraft Bedrock Edition scripting API (`@minecraft/server`), built on top of Dynamic Properties.

## Features

- **Key-value storage** — Store any JSON-serializable data using Dynamic Properties
- **Multiple databases** — Create isolated databases with namespaced keys
- **CRUD operations** — `set`, `get`, `update`, `delete`
- **Smart update** — Merges objects, concatenates arrays, or replaces primitives
- **Utilities** — `keys()`, `size()`, `entries()`, `has()`, `getAll()`
- **Debug tools** — `sendLogs()` and `sendAllDatabases()` for in-game inspection

## Installation

Copy `DatabaseManager.ts` into your Bedrock scripting project.

## Usage

```ts
import { Database } from "./DatabaseManager.js";

// Create a database instance
const db = new Database("players");

// Set a value
db.set("player1", { score: 100, level: 5 });

// Get a value
const data = db.get("player1"); // { score: 100, level: 5 }

// Update (merges objects)
db.update("player1", { score: 200 });
// => { score: 200, level: 5 }

// Check existence
db.has("player1"); // true

// List all keys
db.keys(); // ["player1"]

// Get all entries
db.entries(); // { player1: { score: 200, level: 5 } }

// Delete a property
db.delete("player1");

// Clear the entire database
db.clearAll();

// Clear ALL databases
Database.clearAllDatabases();
```

## API

| Method | Description |
|---|---|
| `set(property, value)` | Store a value |
| `get(property)` | Retrieve a value |
| `update(property, newValue)` | Smart merge/replace a value |
| `delete(property)` | Remove a property |
| `has(property)` | Check if a property exists |
| `keys()` | Get all property names |
| `size()` | Get the number of properties |
| `entries()` | Get all key-value pairs as an object |
| `getAll()` | Get all entries as an array of `{ name, ...value }` |
| `clearAll()` | Remove all properties from this database |
| `sendLogs()` | Send this database's content to chat |
| `Database.clearAllDatabases()` | Clear every database |
| `Database.sendAllDatabases()` | Send all databases' content to chat |

## License

MIT
