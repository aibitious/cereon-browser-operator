export interface OperatorSecurityConfig {
  token: string;
  host: "127.0.0.1" | "::1" | "localhost";
  profile: "observe" | "interact" | "full";
  allowedTools: Set<string>;
  pairingEnabled: boolean;
}

export function loadSecurityConfig(
  env?: Record<string, string | undefined>,
): OperatorSecurityConfig;

export function tokenMatches(actual: unknown, expected: unknown): boolean;
