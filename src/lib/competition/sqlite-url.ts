import { resolve } from 'node:path';

// One database on the notebook, shared by all devices connected to this server.
export const sqliteUrl = `file:${resolve(process.cwd(), 'data/labirinto-maker.db')}`;
