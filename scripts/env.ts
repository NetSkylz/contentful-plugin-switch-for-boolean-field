/**
 * Lecture des variables d'environnement communes aux scripts.
 * Les scripts npm chargent automatiquement le fichier .env (node --env-file-if-exists).
 */
export function requireEnv<const Name extends string>(...names: Name[]): Record<Name, string> {
  const missing = names.filter((n) => !process.env[n]);
  if (missing.length > 0) {
    console.error(`Variable(s) manquante(s) : ${missing.join(', ')}`);
    console.error('Renseigne-les dans le fichier .env (voir .env.example et le README).');
    process.exit(1);
  }
  return Object.fromEntries(names.map((n) => [n, process.env[n]])) as Record<Name, string>;
}

/** Code HTTP d'une erreur renvoyée par contentful-management, s'il y en a un. */
export function httpStatus(error: unknown): number | undefined {
  const e = error as { status?: number; response?: { status?: number } } | null;
  return e?.status ?? e?.response?.status;
}

/** Message lisible d'une erreur quelconque. */
export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
