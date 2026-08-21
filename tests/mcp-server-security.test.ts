import { describe, expect, it } from "vitest";

import { loadSecurityConfig, tokenMatches } from "../mcp-server/security.mjs";

const token = "a".repeat(32);

describe("MCP server security boundary", () => {
  it("rejects missing, default-like, and short tokens", () => {
    expect(() => loadSecurityConfig({})).toThrow(/OPERATOR_TOKEN/);
    expect(() => loadSecurityConfig({ OPERATOR_TOKEN: "dev-token" })).toThrow(/OPERATOR_TOKEN/);
  });

  it("defaults to loopback-only observe mode", () => {
    const config = loadSecurityConfig({ OPERATOR_TOKEN: token });
    expect(config.host).toBe("127.0.0.1");
    expect(config.profile).toBe("observe");
    expect(config.pairingEnabled).toBe(false);
    expect(config.allowedTools.has("read_page")).toBe(true);
    expect(config.allowedTools.has("computer")).toBe(false);
    expect(config.allowedTools.has("javascript_tool")).toBe(false);
  });

  it("requires full mode before JavaScript is exposed", () => {
    const interact = loadSecurityConfig({
      OPERATOR_TOKEN: token,
      OPERATOR_TOOL_PROFILE: "interact",
    });
    expect(interact.allowedTools.has("computer")).toBe(true);
    expect(interact.allowedTools.has("javascript_tool")).toBe(false);

    const full = loadSecurityConfig({ OPERATOR_TOKEN: token, OPERATOR_TOOL_PROFILE: "full" });
    expect(full.allowedTools.has("javascript_tool")).toBe(true);
  });

  it("rejects non-loopback listeners and compares tokens exactly", () => {
    expect(() =>
      loadSecurityConfig({ OPERATOR_TOKEN: token, OPERATOR_WS_HOST: "0.0.0.0" }),
    ).toThrow(/loopback-only/);
    expect(tokenMatches(token, token)).toBe(true);
    expect(tokenMatches(token, `${token}x`)).toBe(false);
  });
});
