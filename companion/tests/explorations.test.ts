// Book VI's Explore tabs, at the settings of the range controls.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { ApplicationGraph, GoldenSection } from "../src/components/Explorations";

// Render the widgets in Node with the slider state supplied for one render.
const settings = vi.hoisted(() => [] as number[]);
vi.mock("react", async (load) => ({
  ...(await load<typeof import("react")>()),
  useState: (initial: number) => [settings.shift() ?? initial, () => {}],
}));

function graph(mode: "greatest" | "defect" | "excess", k: number, x: number, level: number) {
  settings.push(k, x, level);
  const html = renderToStaticMarkup(createElement(ApplicationGraph, { mode }));
  expect(settings).toHaveLength(0);
  return html;
}

function cuts(t: number) {
  settings.push(t);
  const html = renderToStaticMarkup(createElement(GoldenSection));
  expect(settings).toHaveLength(0);
  return html;
}

it("VI.27 offers only the maximum, with no solutions for a hidden C", () => {
  const html = graph("greatest", 0.8, 0.7, 0.55);
  expect(html).toContain("Apply to the half");
  expect(html.match(/<button\b/g)).toHaveLength(1);
});

it("VI.28–29 distinguish near misses from equal areas, even when both readings round alike", () => {
  expect(graph("defect", 0.8, 0.99, 0.02)).not.toContain("— equal");
  expect(graph("defect", 0.8, 0.46, 0.685)).not.toContain("— equal");
  expect(graph("excess", 0.8, 0.5, 0.35)).not.toContain("— equal");
});

it("VI.28–29 keep exact slider solutions and print equal areas alike", () => {
  for (const x of [0.275, 0.725]) {
    const html = graph("defect", 0.8, x, 0.55).replace(/<[^>]+>/g, "");
    expect(html).toMatch(/Applied figure: (\d\.\d{3}), C = \1 — equal/);
  }
  expect(graph("excess", 0.8, 0.54, 0.385)).toContain("— equal");
  // The solution button at k = ½ and level 0.24 lands on a rounding boundary.
  const x = (1 + Math.sqrt(1 - 1.45 * 0.24)) / 2;
  const preset = graph("defect", 0.5, x, 0.24).replace(/<[^>]+>/g, "");
  expect(preset).toMatch(/Applied figure: (\d\.\d{3}), C = \1 — equal/);
});

it("VI.29 can reach the solution for the highest C", () => {
  const x = (Math.sqrt(1 + 4 * 2.16 * 0.98) - 1) / 2;
  const html = graph("excess", 0.8, x, 0.98);
  expect(Number(html.match(/<input[^>]* max="([^"]+)"/)![1])).toBeGreaterThanOrEqual(x);
  expect(html).toContain("— equal");
});

it("VI.30 distinguishes a slider cut at 0.618 from the golden section", () => {
  const html = cuts(0.618);
  expect(html).not.toContain("Extreme and mean ratio.");
  expect(html).not.toContain('class="agree"');
  const golden = cuts((Math.sqrt(5) - 1) / 2);
  expect(golden).toContain("Extreme and mean ratio.");
  expect(golden.match(/class="agree"/g)).toHaveLength(5);
});

it("VI.30 stops after the equal halves of the 3:2 cut", () => {
  const html = cuts(0.6);
  expect(html).toContain("cut 2");
  expect(html).not.toContain("cut 3");
});
