// Mock database for phases 5 to 11: the three curated collections, seeded
// from the JSON files and saved in localStorage, so admin changes show up
// on every page. Read with db.regions, db.resources, db.shelters at render
// time; write with save(). Phase 12 deletes this file: pages then use the API.
import regionsSeed from "./regions.json";
import resourcesSeed from "./resources.json";
import sheltersSeed from "./shelters.json";

const SEEDS = { regions: regionsSeed, resources: resourcesSeed, shelters: sheltersSeed };

function load(name) {
  const saved = localStorage.getItem(`jss-${name}`);
  return saved ? JSON.parse(saved) : SEEDS[name];
}

export const db = {
  regions: load("regions"),
  resources: load("resources"),
  shelters: load("shelters"),
};

// Replace a whole collection, like a PUT on every document at once.
export function save(name, list) {
  db[name] = list;
  localStorage.setItem(`jss-${name}`, JSON.stringify(list));
}

// A new id in the same style as the mock data, e.g. "reg_1733740000000".
export function newId(prefix) {
  return `${prefix}_${Date.now()}`;
}
