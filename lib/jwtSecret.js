const FORBIDDEN_SECRETS = new Set([
  "greenfibre_b2b_secret_key_2024",
  "secret",
  "changeme",
]);

export function getJwtSecretString() {
  const secret = (process.env.JWT_SECRET || "").trim();
  if (!secret || secret.length < 32 || FORBIDDEN_SECRETS.has(secret)) {
    throw new Error(
      "FATAL: JWT_SECRET is missing, insecure, or shorter than 32 characters."
    );
  }
  return secret;
}

export function getJwtSecretBytes() {
  return new TextEncoder().encode(getJwtSecretString());
}
