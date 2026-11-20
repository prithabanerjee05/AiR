/**
 * SQLite to Neon PostgreSQL Data Migration Script for AiR
 * 
 * Extracts data from local SQLite database (data/air.db)
 * and generates clean, sequential SQL INSERT queries ready to be executed
 * directly in Neon's SQL Editor (or piped via psql).
 * 
 * Preserves:
 *  - Users & credentials
 *  - UserPreferences (themes, sound, gestures)
 *  - CalculatorHistory
 *  - Quizzes & QuizAttempts
 *  - LearningProgress
 *  - ArcadeScores & High Scores
 *  - Achievements & UserAchievements
 *  - Artworks & SVG vector strokes
 * 
 * Usage:
 *   node scripts/export-sqlite-to-neon.js [output.sql]
 */

import sqlite3 from 'sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, '../data/air.db');
const outputPath = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, '../data/neon_seed.sql');

if (!fs.existsSync(dbPath)) {
  console.error(`Error: Source SQLite database not found at ${dbPath}`);
  process.exit(1);
}

const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY);

function queryAll(sql) {
  return new Promise((resolve, reject) => {
    db.all(sql, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function escapeSqlValue(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return val;
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  const str = String(val).replace(/'/g, "''");
  return `'${str}'`;
}

function formatSqlTimestamp(val) {
  if (!val) return 'NULL';
  if (typeof val === 'number') {
    return `'${new Date(val).toISOString()}'`;
  }
  return `'${val}'`;
}

async function runExport() {
  console.log(`Reading SQLite database: ${dbPath}`);
  
  const tables = [
    { name: 'users', tsCols: ['createdAt', 'updatedAt'], boolCols: [] },
    { name: 'user_preferences', tsCols: ['updatedAt'], boolCols: ['soundEnabled', 'reducedMotion'] },
    { name: 'calculator_history', tsCols: ['createdAt'], boolCols: [] },
    { name: 'quizzes', tsCols: ['createdAt'], boolCols: [] },
    { name: 'quiz_attempts', tsCols: ['completedAt'], boolCols: [] },
    { name: 'learning_progress', tsCols: ['updatedAt'], boolCols: [] },
    { name: 'arcade_scores', tsCols: ['completedAt'], boolCols: [] },
    { name: 'achievements', tsCols: [], boolCols: [] },
    { name: 'user_achievements', tsCols: ['earnedAt'], boolCols: [] },
    { name: 'artworks', tsCols: ['createdAt'], boolCols: [] }
  ];

  const sqlStatements = [
    '-- AiR (AI in Reality) Database Migration Export: SQLite -> Neon PostgreSQL',
    `-- Exported At: ${new Date().toISOString()}`,
    'BEGIN;',
    ''
  ];

  let totalRecords = 0;

  for (const table of tables) {
    const rows = await queryAll(`SELECT * FROM ${table.name}`);
    console.log(`Table ${table.name}: ${rows.length} rows`);
    if (rows.length === 0) continue;

    totalRecords += rows.length;
    sqlStatements.push(`-- Data for table: ${table.name} (${rows.length} records)`);

    for (const row of rows) {
      const keys = Object.keys(row);
      const values = keys.map((key) => {
        const val = row[key];
        if (table.tsCols.includes(key)) {
          return formatSqlTimestamp(val);
        }
        if (table.boolCols.includes(key)) {
          return val === 1 || val === true ? 'TRUE' : 'FALSE';
        }
        return escapeSqlValue(val);
      });

      sqlStatements.push(
        `INSERT INTO "${table.name}" (${keys.map((k) => `"${k}"`).join(', ')}) VALUES (${values.join(', ')}) ON CONFLICT DO NOTHING;`
      );
    }
    sqlStatements.push('');
  }

  sqlStatements.push('COMMIT;');
  sqlStatements.push('');

  fs.writeFileSync(outputPath, sqlStatements.join('\n'), 'utf-8');
  console.log(`\nSuccessfully exported ${totalRecords} records to:\n${outputPath}`);
  db.close();
}

runExport().catch((err) => {
  console.error('Migration export failed:', err);
  process.exit(1);
});
