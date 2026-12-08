/**
 * Lecture des variables d'environnement communes aux scripts.
 * Les scripts npm chargent automatiquement le fichier .env (node --env-file-if-exists).
 */
export function requireEnv(...names) {
  const missing = names.filter((n) => !process.env[n]);
  if (missing.length > 0) {
    console.error(`Variable(s) manquante(s) : ${missing.join(', ')}`);
    console.error('Renseigne-les dans le fichier .env (voir .env.example et le README).');
    process.exit(1);
  }
  return Object.fromEntries(names.map((n) => [n, process.env[n]]));
}
