/**
 * Codility-style Node.js task: account balances after a list of operations.
 *
 * Implement balances. Do not change the checks at the bottom.
 *
 * You are given operations. Each item is:
 *   { account, type, amount }
 *   account — a number
 *   type    — "deposit" or "withdraw"
 *   amount  — a positive integer
 *
 * Process the operations from left to right. An account starts at 0 the
 * first time it appears.
 *   deposit  — add amount to that account
 *   withdraw — subtract amount only when the balance is at least amount.
 *              If the balance is too small, skip that operation.
 *
 * Return one object per account that appeared:
 *   { account, balance }
 * Sort by account ascending. An account that ends at 0 is still included.
 * A skipped withdraw still counts as an appearance when that account has
 * not been seen before.
 *
 * Do not change the operations array.
 *
 * Example:
 *   balances([
 *     { account: 2, type: "deposit", amount: 100 },
 *     { account: 1, type: "deposit", amount: 50 },
 *     { account: 2, type: "withdraw", amount: 40 },
 *     { account: 1, type: "withdraw", amount: 80 },
 *     { account: 3, type: "withdraw", amount: 10 },
 *   ])
 *   // [
 *   //   { account: 1, balance: 50 },
 *   //   { account: 2, balance: 60 },
 *   //   { account: 3, balance: 0 },
 *   // ]
 *   // account 1 stays at 50 because 80 is more than 50
 *   // account 3 appears with 0 because its only withdraw is skipped
 */

import assert from "node:assert/strict";

export function balances(operations) {
    if (operations.length === 0) return []
  let accounts = {};
  console.log({operations})
  let above = new Set()
  let zero = new Set()
  for (let i = 0; i < operations.length; i++) {
    let currObj = operations[i];
    let currAcc = currObj["account"];
    let currtype = currObj["type"];
    let currAmt = currObj["amount"];
    if (!accounts[currAcc]) {
      if (currtype === "deposit") {
        accounts[currAcc] = currAmt;
      } else {
        accounts[currAcc] = 0
      }
    } else if (currtype === "deposit") {
      accounts[currAcc] = accounts[currAcc] + currAmt;
    } else if (currtype === "withdraw" && accounts[currAcc] >= currAmt) {
      accounts[currAcc] = accounts[currAcc] - currAmt;
    }
    // let currAfter = { account: currAcc, balance: accounts[currAcc] },
    if (accounts[currAcc] === 0){
        zero.add(currAcc)
        if (above.has(currAcc)){
            above.delete(currAcc)
        }
    } else {
        above.add(currAcc)
        if (zero.has(currAcc)){
            zero.delete(currAcc)
        }
    }
  }
  let sortedAbove = [...above]
  if(sortedAbove.length > 1){
   sortedAbove.sort((a,b) => accounts[a] - accounts[b])
  }
  const all = [...sortedAbove, ...zero]
  let final = []
  for (let i=0; i < all.length; i++){
    let item = {'account': all[i], 'balance': accounts[all[i]]}
    final.push(item)
  }
//   console.log({accounts, above, zero, sortedAbove, all, final })
  return final 

}

/**
 * Codility-style Node.js task: totals for products that were sold.
 *
 * Implement soldUnits. Do not change the checks at the bottom.
 *
 * You are given:
 *   products — { id, name }
 *   sales    — { productId, units }
 *              units is an integer of 0 or more
 *
 * Return one object per product that has at least one sale:
 *   { productId, name, units }
 * units is the sum of that product's sales.
 *
 * Rules:
 * - A product with no sales is left out.
 * - A sale whose productId matches no product is left out.
 * - If two products share an id, the later product supplies name.
 * - A sale of 0 units still counts. That product appears.
 * - Sort by units descending. When two totals are equal, the smaller
 *   productId comes first.
 * - Do not change products or sales.
 *
 * Example:
 *   soldUnits(
 *     [
 *       { id: 2, name: "Pen" },
 *       { id: 1, name: "Cup" },
 *       { id: 2, name: "Pencil" },
 *     ],
 *     [
 *       { productId: 2, units: 3 },
 *       { productId: 1, units: 3 },
 *       { productId: 9, units: 5 },
 *       { productId: 2, units: 0 },
 *     ],
 *   )
 *   // [
 *   //   { productId: 1, name: "Cup", units: 3 },
 *   //   { productId: 2, name: "Pencil", units: 3 },
 *   // ]
 *   // Product 2 is "Pencil" because that row comes later.
 *   // Product 9 has a sale and no product row, so it is left out.
 *   // Both totals are 3, so product 1 comes before product 2.
 */

export function soldUnits(products, sales) {
    if (products.length === 0 || sales.length === 0) return []
    // products
    const prodIds = {}
    for (let i=0; i< products.length; i++){
        const currId = products[i]['id']
        const currName = products[i]['name']
        prodIds[currId] = currName
    }
    let sold = {}
    for (let y=0; y < sales.length; y++){
        let id = sales[y]['productId']
        if(prodIds[id]){
            let units = sales[y]['units']
            if (sold[id]){
                sold[id] = sold[id] + units
            } else {
                sold[id] = units
            }
        }
    }

    let final = []
    const soldArr = Object.entries(sold)
    if (soldArr.length > 1){
        soldArr.sort((a, b)=> b[1] - a[1])
    }
    console.log({soldArr})
    console.log({prodIds, sold, products, sales})
    let previousUnits 
    let previousId
    for (let z=0; z< soldArr.length; z++){
        let productId = Number(soldArr[z][0])
        let name = prodIds[soldArr[z][0]]
        console.log({name})
        let units = soldArr[z][1]
       let item = { 'productId': productId, 'name': name, 'units': units }
       console.log({item})
       
       if (final.length === 0){
        final.push(item)
        previousUnits = item['units']
        previousId = item['productId']
       } else {
        if (item['units'] === previousUnits && previousId > item[productId]){
            // last unit
            const last = [...final[final.length - 1]]
            final.pop()
            final.push(item)
            final.push(last)
        } else {
            final.push(item)
        }
       }
    }



  console.log({final})
  
  return final
}

// --- checks (node codility2.js) ---

function check() {
  assert.deepEqual(balances([]), []);

  const operations = [
    { account: 2, type: "deposit", amount: 100 },
    { account: 1, type: "deposit", amount: 50 },
    { account: 2, type: "withdraw", amount: 40 },
    { account: 1, type: "withdraw", amount: 80 },
    { account: 3, type: "withdraw", amount: 10 },
  ];
  const snapshot = structuredClone(operations);
  assert.deepEqual(balances(operations), [
    { account: 1, balance: 50 },
    { account: 2, balance: 60 },
    { account: 3, balance: 0 },
  ]);
  assert.deepEqual(operations, snapshot, "do not change operations");

  assert.deepEqual(
    balances([
      { account: 4, type: "deposit", amount: 30 },
      { account: 4, type: "withdraw", amount: 30 },
    ]),
    [{ account: 4, balance: 0 }],
  );

  assert.deepEqual(
    balances([
      { account: 5, type: "deposit", amount: 10 },
      { account: 5, type: "deposit", amount: 15 },
      { account: 5, type: "withdraw", amount: 25 },
    ]),
    [{ account: 5, balance: 0 }],
  );

  checkSoldUnits();

  console.log("all checks passed");
}

function checkSoldUnits() {
  assert.deepEqual(soldUnits([], []), []);
  assert.deepEqual(
    soldUnits([{ id: 1, name: "Cup" }], []),
    [],
  );
  assert.deepEqual(
    soldUnits([], [{ productId: 1, units: 4 }]),
    [],
  );

  const products = [
    { id: 2, name: "Pen" },
    { id: 1, name: "Cup" },
    { id: 2, name: "Pencil" },
  ];
  const sales = [
    { productId: 2, units: 3 },
    { productId: 1, units: 3 },
    { productId: 9, units: 5 },
    { productId: 2, units: 0 },
  ];
  const productsSnapshot = structuredClone(products);
  const salesSnapshot = structuredClone(sales);
  assert.deepEqual(soldUnits(products, sales), [
    { productId: 1, name: "Cup", units: 3 },
    { productId: 2, name: "Pencil", units: 3 },
  ]);
  assert.deepEqual(products, productsSnapshot, "do not change products");
  assert.deepEqual(sales, salesSnapshot, "do not change sales");

  assert.deepEqual(
    soldUnits(
      [{ id: 4, name: "Bag" }],
      [{ productId: 4, units: 0 }],
    ),
    [{ productId: 4, name: "Bag", units: 0 }],
  );

  assert.deepEqual(
    soldUnits(
      [
        { id: 3, name: "Tape" },
        { id: 1, name: "Cup" },
      ],
      [
        { productId: 3, units: 2 },
        { productId: 1, units: 1 },
        { productId: 3, units: 4 },
      ],
    ),
    [
      { productId: 3, name: "Tape", units: 6 },
      { productId: 1, name: "Cup", units: 1 },
    ],
  );
}

const isMain =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/"));
if (isMain) {
  try {
    check();
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  }
}
