// The arithmetic behind Book V's Explore tabs (V.16, V.22, V.23).
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { findWitness, MultiplesGrid } from "../src/components/MultiplesGrid";
import { chain, chainRatios, type ChainOrder } from "../src/components/Proportions";
import { items } from "../src/lib/corpus";
import { positiveValues, type Figure } from "../src/lib/measure";

const magnitudes = [
  [40, 50, 60, 40],
  [60, 40, 50, 40],
  [7 * Math.SQRT2, 7, 3, 11],
  [1, 9, 2.5, 100],
];

it.each<ChainOrder>(["ordered", "perturbed"])("ex aequali, %s: the hypotheses hold and the ends are in the same ratio", (order) => {
  for (const [a, b, c, d] of magnitudes) {
    const { e, f } = chain(order, a, b, c, d);
    const [first, second] = order === "ordered" ? [d / e, e / f] : [e / f, d / e];
    expect(first).toBeCloseTo(a / b, 9);
    expect(second).toBeCloseTo(b / c, 9);
    expect(d / f).toBeCloseTo(a / c, 9);
  }
});

it.each<ChainOrder>(["ordered", "perturbed"])("ex aequali, %s: the ratios shown are those of the magnitudes, and equal ones print alike", (order) => {
  // In the last, A : C is 0.8125, a tie at three places: (D : E)(E : F) comes out just below it.
  for (const [a, b, c, d] of [...magnitudes, [65, 50, 80, 40]]) {
    const { e, f } = chain(order, a, b, c, d);
    const size: Record<string, number> = { A: a, B: b, C: c, D: d, E: e, F: f };
    const { above, below, ends } = chainRatios(order, a, b, c);
    for (const { names, value } of [...above, ...below]) expect(value, names.join(" : ")).toBeCloseTo(size[names[0]] / size[names[1]], 9);
    for (const pair of [above, below]) expect(pair[0].value * pair[1].value).toBeCloseTo(ends, 9);
    for (const tone of [1, 2]) {
      const [x, y] = [...above, ...below].filter((r) => r.tone === tone);
      expect(x.value).toBe(y.value);
    }
  }
});

it("a figure with a magnitude of no size gives no reading, rather than a stale or infinite one", () => {
  const line = (length: number) => ({ dimension: 1, A: { dimension: 0, x: 30, y: 30 }, B: { dimension: 0, x: 30 + length, y: 30 } });
  const figure = (lengths: Record<string, number>): Figure => ({ lookupElement: (n) => (n in lengths ? line(lengths[n]) : null) });
  expect(positiveValues(figure({ A: 40, B: 50 }), ["A", "B"])).toEqual([40, 50]);
  for (const a of [0, 1e-12, Infinity, NaN]) expect(positiveValues(figure({ A: a, B: 50 }), ["A", "B"]), String(a)).toBeNull();
});

it("alternation: A : B = C : D and A : C = B : D hold together and fail together", () => {
  for (const [a, b, c] of magnitudes)
    for (const percent of [70, 99, 100, 101, 130]) {
      const d = (((b * c) / a) * percent) / 100;
      const given = findWitness(a, b, c, d);
      const alternate = findWitness(a, c, b, d);
      expect(given === null, `${a}, ${b}, ${c} at ${percent}%`).toBe(percent === 100);
      expect(alternate === null, `${a}, ${b}, ${c} at ${percent}%`).toBe(percent === 100);
      // A smaller D makes C : D and B : D the greater ratios.
      if (given && alternate) expect([given.first, alternate.first]).toEqual([percent > 100, percent > 100]);
    }
});

it("V.16: a visible comparison can differ even when the Def. 7 witness is outside the grid", () => {
  // At 102% D, 11A = 12C but 11B < 12D. The strict witness is (12, 13).
  const html = renderToStaticMarkup(
    createElement(MultiplesGrid, { given: { values: [60, 55, 50, 46.75], names: ["A", "C", "B", "D"] } }),
  );
  expect(html).toContain("mg-eq mg-diff");
  expect(html).toContain("Show m = 12, n = 13");
  expect(html).not.toContain("every comparison shown agrees");
  expect(html).toContain("That witness is outside the visible grid.");
});

it("the Explore tabs are where the notes say", () => {
  const explore = (id: string) => items.get(id)!.prop!.annotation!.explore?.map((x) => (x.type === "ratio-chain" ? x.order : x.type));
  expect(explore("V.16")).toEqual(["alternation"]);
  expect(explore("V.22")).toEqual(["ordered"]);
  expect(explore("V.23")).toEqual(["perturbed"]);
});
