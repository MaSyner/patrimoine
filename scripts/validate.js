import { join } from 'node:path';
import { readJson,sourcePhoto,validateDossier } from '../src/storage.js';
import { privateDir } from './build.js';

try {
  const dossier = await readJson(join(privateDir,'dossier.json'));
  const issues = validateDossier(dossier);
  if (!issues.length) {
    const photos = [dossier.borrower.portrait,...(dossier.properties ?? []).flatMap(item => item.photos ?? [])].filter(Boolean);
    for (const [index,photo] of photos.entries()) {
      if (!await sourcePhoto(privateDir,photo.file)) issues.push('photos[' + index + '].file');
    }
  }
  if (issues.length) throw new Error('Champs à corriger :\n' + issues.join('\n'));
  console.log('Dossier valide et photographies référencées disponibles.');
} catch (error) {
  console.error(error.code ? 'Impossible de lire le dossier local.' : error.message);
  process.exitCode = 1;
}
