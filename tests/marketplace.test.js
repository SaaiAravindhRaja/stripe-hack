import test from "node:test";
import assert from "node:assert/strict";
import { browseDesigns, designs, sellers, marketplaceSale } from "../src/domain/marketplace.js";
import { options } from "../src/domain/kit.js";

test("all marketplace customisations balance exactly to one customer payment", () => {
  for (const vessel of Object.keys(options.vessel))
    for (const plant of Object.keys(options.plant))
      for (const ground of Object.keys(options.ground))
        for (const miniature of Object.keys(options.miniature))
          for (const seller of sellers) {
            const sale = marketplaceSale({ vessel, plant, ground, miniature }, seller);
            assert.equal(sale.seller + sale.designer + sale.platform, sale.total);
            assert.ok(Object.values(sale).every(value => Number.isInteger(value) && value > 0));
          }
});
test("seller fulfilment premium and design customisations update the split", () => {
  const kit = designs[0].kit;
  const original = marketplaceSale(kit, sellers[0]);
  assert.equal(original.total, 5900);
  assert.equal(original.designer, 885);
  assert.equal(marketplaceSale(kit, sellers[1]).total, original.total + 800);
  assert.equal(marketplaceSale({ ...kit, vessel: "dome" }, sellers[0]).total, original.total + 1000);
  assert.deepEqual(kit, designs[0].kit);
});

test("catalogue entries are distinct complete kits with searchable product attributes", () => {
  assert.equal(designs.length, 12);
  assert.equal(new Set(designs.map(design => design.id)).size, 12);
  assert.equal(new Set(designs.map(design => JSON.stringify(design.kit))).size, 12);
  for (const design of designs) {
    for (const field of Object.keys(options)) assert.ok(options[field][design.kit[field]]);
    assert.ok(browseDesigns({ query: design.name.toUpperCase() }).includes(design));
  }
  assert.equal(browseDesigns({ query: "  MAYA   fern " }).length, 3);
  assert.ok(browseDesigns({ query: "nerve plant" }).every(design => design.kit.plant === "fittonia"));
});
test("combined filters, price boundaries, sorting and empty results stay consistent", () => {
  assert.deepEqual(browseDesigns({ plant: "moss", vessel: "bowl", style: "Zen", price: "under55" }).map(design => design.name), ["Quiet dunes"]);
  assert.ok(browseDesigns({ price: "55to65" }).some(design => design.name === "Moss sanctuary"));
  assert.equal(browseDesigns({ query: "not-a-terrarium" }).length, 0);
  for (const price of ["under55", "55to65", "over65"]) {
    const results = browseDesigns({ price });
    assert.ok(results.length > 0);
    assert.ok(results.every(design => {
      const amount = marketplaceSale(design.kit, sellers[0]).total / 100;
      return price === "under55" ? amount < 55 : price === "55to65" ? amount >= 55 && amount <= 65 : amount > 65;
    }));
  }
  const ascending = browseDesigns({ sort: "price-low" }).map(design => marketplaceSale(design.kit, sellers[0]).total);
  assert.deepEqual(ascending, [...ascending].sort((a, b) => a - b));
  const descending = browseDesigns({ sort: "price-high" }).map(design => marketplaceSale(design.kit, sellers[0]).total);
  assert.deepEqual(descending, [...ascending].reverse());
  assert.equal(browseDesigns({ sort: "name" })[0].name, "Blush oasis");
  assert.deepEqual(browseDesigns(), designs);
});
