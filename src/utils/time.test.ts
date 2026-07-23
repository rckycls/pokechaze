import { describe, expect, it } from "vitest";
import { elapsedFromTimestamps, formatElapsed } from "./time";

describe("time utilities", () => {
  it("formats timer values", () => {
    expect(formatElapsed(8)).toBe("0:08");
    expect(formatElapsed(1888)).toBe("31:28");
    expect(formatElapsed(3661)).toBe("1:01:01");
  });

  it("calculates elapsed time from timestamps", () => {
    expect(elapsedFromTimestamps(1000, 6500)).toBe(5);
  });
});
