import type { ProblemDefinition, VizStep, WatchVar } from "@/lib/types";
import { createStepIdFactory } from "@/lib/uniqueStepId";

export type BuySellStockInput = {
  prices: number[];
};

export type BuySellStockState = {
  prices: number[];
  currentIndex: number | null;
  minPrice: number | null;
  minIndex: number | null;
  maxProfit: number;
  buyIndex: number | null;
  sellIndex: number | null;
  currentProfit: number | null;
  profitJustUpdated: boolean;
  minJustUpdated: boolean;
  done: boolean;
};

export function generateSteps(input: BuySellStockInput): VizStep<BuySellStockState>[] {
  const { prices } = input;
  const steps: VizStep<BuySellStockState>[] = [];
  const uid = createStepIdFactory();

  let minPrice = Infinity;
  let minIndex = -1;
  let maxProfit = 0;
  let buyIndex = -1;
  let sellIndex = -1;

  const base = (partial: Partial<BuySellStockState>): BuySellStockState => ({
    prices,
    currentIndex: null,
    minPrice: minPrice === Infinity ? null : minPrice,
    minIndex: minIndex === -1 ? null : minIndex,
    maxProfit,
    buyIndex: buyIndex === -1 ? null : buyIndex,
    sellIndex: sellIndex === -1 ? null : sellIndex,
    currentProfit: null,
    profitJustUpdated: false,
    minJustUpdated: false,
    done: false,
    ...partial,
  });

  const w = (partial: {
    i?: string;
    price?: string;
    minPrice?: string;
    profit?: string;
    result?: string;
  }): WatchVar[] => [
    { name: "i", value: partial.i ?? "—", tone: partial.i && partial.i !== "—" ? "accent" : "muted" },
    { name: "price", value: partial.price ?? "—", tone: partial.price ? "neutral" : "muted" },
    {
      name: "minPrice",
      value: partial.minPrice ?? (minPrice === Infinity ? "∞" : String(minPrice)),
      tone: "neutral",
    },
    {
      name: "maxProfit",
      value: partial.profit ?? String(maxProfit),
      tone: maxProfit > 0 ? "success" : "muted",
    },
    ...(partial.result ? [{ name: "return", value: partial.result, tone: "success" as const }] : []),
  ];

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "Initialize minPrice = ∞ and maxProfit = 0, then walk the prices.",
    highlightLines: { java: [3, 4], python: [3, 4], cpp: [4, 5] },
    watches: w({}),
    state: base({}),
  });

  for (let i = 0; i < prices.length; i++) {
    const price = prices[i];

    steps.push({
      id: uid(`i${i}-enter`),
      op: "ITERATE",
      caption: `i = ${i}, price = ${price}.`,
      highlightLines: { java: [5], python: [5], cpp: [6] },
      watches: w({ i: String(i), price: String(price) }),
      state: base({ currentIndex: i }),
    });

    if (price < minPrice) {
      steps.push({
        id: uid(`i${i}-newmin`),
        op: "WRITE",
        caption: `New lowest price ${price}. Update minPrice.`,
        highlightLines: { java: [6, 7], python: [6, 7], cpp: [7, 8] },
        watches: w({ i: String(i), price: String(price), minPrice: String(price) }),
        state: base({ currentIndex: i, minJustUpdated: true }),
      });
      minPrice = price;
      minIndex = i;
      steps.push({
        id: uid(`i${i}-minset`),
        op: "PUT",
        caption: `minPrice is now ${minPrice} (day ${minIndex}). No sale possible yet.`,
        highlightLines: { java: [7], python: [7], cpp: [8] },
        watches: w({ i: String(i), price: String(price), minPrice: String(minPrice) }),
        state: base({ currentIndex: i, minIndex }),
      });
    } else {
      const profit = price - minPrice;
      steps.push({
        id: uid(`i${i}-profit`),
        op: "COMPUTE",
        caption: `Selling at ${price} (bought at ${minPrice}) would net ${profit}.`,
        highlightLines: { java: [9], python: [9], cpp: [10] },
        watches: w({ i: String(i), price: String(price), profit: String(profit) }),
        state: base({ currentIndex: i, currentProfit: profit }),
      });

      if (profit > maxProfit) {
        maxProfit = profit;
        buyIndex = minIndex;
        sellIndex = i;
        steps.push({
          id: uid(`i${i}-best`),
          op: "WRITE",
          caption: `New best profit ${maxProfit}. Record buy=${minIndex}, sell=${i}.`,
          highlightLines: { java: [9], python: [9], cpp: [10] },
          watches: w({ i: String(i), price: String(price), profit: String(maxProfit) }),
          state: base({
            currentIndex: i,
            currentProfit: maxProfit,
            profitJustUpdated: true,
          }),
        });
      } else {
        steps.push({
          id: uid(`i${i}-skip`),
          op: "COMPARE",
          caption: `${profit} ≤ current best ${maxProfit}. Keep the best.`,
          highlightLines: { java: [9], python: [9], cpp: [10] },
          watches: w({ i: String(i), price: String(price), profit: String(profit) }),
          state: base({ currentIndex: i, currentProfit: profit }),
        });
      }
    }
  }

  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption:
      maxProfit > 0
        ? `Return maxProfit = ${maxProfit} (buy day ${buyIndex} @ ${prices[buyIndex]}, sell day ${sellIndex} @ ${prices[sellIndex]}).`
        : "No profitable transaction. Return 0.",
    highlightLines: { java: [12], python: [10], cpp: [13] },
    watches: w({ result: String(maxProfit) }),
    state: base({ done: true }),
  });

  return steps;
}

export const bestTimeToBuyAndSellStock: ProblemDefinition<BuySellStockInput, BuySellStockState> = {
  slug: "best-time-to-buy-and-sell-stock",
  title: "Best Time to Buy and Sell Stock",
  difficulty: "Easy",
  topics: ["Array", "DP"],
  leetcodeId: 121,
  exampleInput: "prices = [7, 1, 5, 3, 6, 4]",
  statement:
    "You are given an array prices where prices[i] is the price of a given stock on the i-th day. You want to maximize your profit by choosing a single day to buy and a different later day to sell. Return the maximum profit you can achieve. If no profit is possible, return 0.",
  intuition:
    "Track the cheapest price seen so far as you scan. On each day, the best sale ending there is price − minPrice. Keep the largest such value. One pass, no nested loop.",
  complexity: {
    time: "O(n) — single pass over prices",
    space: "O(1) — only two running variables",
  },
  codeExplanation:
    "Initialize minPrice = ∞ and maxProfit = 0. For each price, if it is below minPrice, update minPrice; otherwise compute price − minPrice and keep it in maxProfit if it is larger. Return maxProfit.",
  defaultInput: { prices: [7, 1, 5, 3, 6, 4] },
  generateSteps,
  vizSteps: generateSteps({ prices: [7, 1, 5, 3, 6, 4] }),
  inputSchema: {
    fields: [{ key: "prices", label: "prices", type: "number[]" }],
  },
  solutions: {
    java: `class Solution {
    public int maxProfit(int[] prices) {
        int minPrice = Integer.MAX_VALUE;
        int maxProfit = 0;
        for (int i = 0; i < prices.length; i++) {
            if (prices[i] < minPrice) {
                minPrice = prices[i];
            } else {
                maxProfit = Math.max(maxProfit, prices[i] - minPrice);
            }
        }
        return maxProfit;
    }
}`,
    python: `class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        min_price = float("inf")
        max_profit = 0
        for i, price in enumerate(prices):
            if price < min_price:
                min_price = price
            else:
                max_profit = max(max_profit, price - min_price)
        return max_profit`,
    cpp: `class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int minPrice = INT_MAX;
        int maxProfit = 0;
        for (int i = 0; i < (int)prices.size(); i++) {
            if (prices[i] < minPrice) {
                minPrice = prices[i];
            } else {
                maxProfit = max(maxProfit, prices[i] - minPrice);
            }
        }
        return maxProfit;
    }
};`,
  },
};
