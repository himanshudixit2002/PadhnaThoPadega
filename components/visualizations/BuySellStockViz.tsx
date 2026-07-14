"use client";

import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { BuySellStockState } from "@/lib/problems/best-time-to-buy-and-sell-stock";
import { springs, kineticPop, celebrate } from "@/lib/motion";
import { VizLegend } from "@/components/viz/VizLegend";
import { Confetti } from "@/components/viz/Confetti";

const W = 560;
const H = 240;
const PAD_L = 36;
const PAD_R = 20;
const PAD_T = 24;
const PAD_B = 28;

function BuySellStockVizImpl({ state }: { state: BuySellStockState }) {
  const { prices } = state;
  const n = prices.length;
  const max = Math.max(...prices);
  const min = Math.min(...prices);
  const span = Math.max(max - min, 1);

  const x = (i: number) => PAD_L + (i / Math.max(n - 1, 1)) * (W - PAD_L - PAD_R);
  const y = (p: number) => PAD_T + (1 - (p - min) / span) * (H - PAD_T - PAD_B);

  const linePath = prices.map((p, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(p)}`).join(" ");
  const areaPath =
    n > 0
      ? `${linePath} L ${x(n - 1)} ${H - PAD_B} L ${x(0)} ${H - PAD_B} Z`
      : "";

  const profitAreaPath =
    state.buyIndex !== null && state.sellIndex !== null
      ? `M ${x(state.buyIndex)} ${y(prices[state.buyIndex])} ` +
        `L ${x(state.sellIndex)} ${y(prices[state.sellIndex])} ` +
        `L ${x(state.sellIndex)} ${H - PAD_B} ` +
        `L ${x(state.buyIndex)} ${H - PAD_B} Z`
      : "";

  const done = state.done && state.maxProfit > 0;

  return (
    <div className="buysell-viz">
      <VizLegend
        items={[
          { label: "Current day", swatch: "current" },
          { label: "Running min", swatch: "structure" },
          { label: "Buy / Sell", swatch: "result" },
          { label: "Profit area", swatch: "idle" },
        ]}
      />

      <div className="buysell-meta">
        <span className="meta-pill">
          min price <strong>{state.minPrice ?? "∞"}</strong>
        </span>
        <motion.span
          className="meta-pill accent"
          layout
          transition={springs.snappy}
          key={`mp-${state.maxProfit}`}
        >
          max profit <strong>{state.maxProfit}</strong>
        </motion.span>
        {state.currentProfit !== null && state.currentProfit > 0 && (
          <motion.span
            className="meta-pill"
            variants={kineticPop}
            initial="initial"
            animate="animate"
            key={`cp-${state.currentIndex}-${state.currentProfit}`}
          >
            now {state.currentProfit}
          </motion.span>
        )}
        {state.profitJustUpdated && (
          <motion.span
            className="meta-pill success"
            variants={celebrate}
            initial="idle"
            animate="hit"
            key={`best-${state.currentIndex}`}
          >
            NEW BEST
          </motion.span>
        )}
      </div>

      <div className="buysell-chart-wrap">
        <svg className="buysell-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Price chart">
          <defs>
            <linearGradient id="buysell-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="buysell-profit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--success)" stopOpacity="0.45" />
              <stop offset="100%" stopColor="var(--success)" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          {[0, 0.5, 1].map((t) => (
            <line
              key={t}
              className="buysell-grid"
              x1={PAD_L}
              x2={W - PAD_R}
              y1={PAD_T + t * (H - PAD_T - PAD_B)}
              y2={PAD_T + t * (H - PAD_T - PAD_B)}
            />
          ))}

          {n > 0 && <path className="buysell-area" d={areaPath} fill="url(#buysell-area)" />}
          <path className="buysell-line" d={linePath} fill="none" />

          <motion.path
            className="buysell-profit-area"
            d={profitAreaPath || undefined}
            fill="url(#buysell-profit)"
            opacity={profitAreaPath ? 1 : 0}
            initial={false}
            animate={{ opacity: profitAreaPath ? 1 : 0 }}
            transition={{ duration: 0.4 }}
          />

          {prices.map((p, i) => (
            <g key={i}>
              <circle
                className={`buysell-pt ${i === state.minIndex ? "min" : ""}`}
                cx={x(i)}
                cy={y(p)}
                r={i === state.minIndex ? 4.5 : 3}
              />
              {i === state.currentIndex && (
                <motion.circle
                  className="buysell-current"
                  cx={x(i)}
                  cy={y(p)}
                  r={7}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={springs.bouncy}
                />
              )}
              <text
                className="buysell-axis"
                x={x(i)}
                y={H - 8}
                textAnchor="middle"
              >
                {i}
              </text>
            </g>
          ))}

          <AnimatePresence>
            {state.minIndex !== null && state.minPrice !== null && (
              <motion.g
                key={`min-track-${state.minIndex}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={springs.snappy}
              >
                <line
                  className="buysell-min-track"
                  x1={x(state.minIndex)}
                  y1={y(state.minPrice)}
                  x2={W - PAD_R}
                  y2={y(state.minPrice)}
                  strokeDasharray="4 4"
                />
                <motion.g
                  variants={state.minJustUpdated ? kineticPop : undefined}
                  initial={state.minJustUpdated ? "initial" : false}
                  animate={state.minJustUpdated ? "animate" : false}
                >
                  <text
                    className="buysell-min-label"
                    x={x(state.minIndex)}
                    y={y(state.minPrice) - 10}
                    textAnchor="middle"
                  >
                    min {state.minPrice}
                  </text>
                </motion.g>
              </motion.g>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {state.buyIndex !== null && (
              <motion.g
                key="buy-marker"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={springs.bouncy}
              >
                <line
                  className="buysell-buyline"
                  x1={x(state.buyIndex)}
                  y1={y(prices[state.buyIndex])}
                  x2={x(state.buyIndex)}
                  y2={H - PAD_B}
                />
                <circle
                  className="buysell-marker buy"
                  cx={x(state.buyIndex)}
                  cy={y(prices[state.buyIndex])}
                  r={6}
                />
                <text
                  className="buysell-marker-label buy"
                  x={x(state.buyIndex)}
                  y={y(prices[state.buyIndex]) + 18}
                  textAnchor="middle"
                >
                  BUY
                </text>
              </motion.g>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {state.sellIndex !== null && (
              <motion.g
                key="sell-marker"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={springs.bouncy}
              >
                <circle
                  className="buysell-marker sell"
                  cx={x(state.sellIndex)}
                  cy={y(prices[state.sellIndex])}
                  r={6}
                />
                <text
                  className="buysell-marker-label sell"
                  x={x(state.sellIndex)}
                  y={y(prices[state.sellIndex]) - 12}
                  textAnchor="middle"
                >
                  SELL
                </text>
              </motion.g>
            )}
          </AnimatePresence>
        </svg>

        {done && <Confetti active className="buysell-confetti" />}
      </div>

      <div className="buysell-daystrip">
        {prices.map((p, i) => (
          <div
            key={i}
            className={`buysell-day ${i === state.currentIndex ? "current" : ""} ${
              i === state.minIndex ? "min" : ""
            } ${i === state.buyIndex ? "buy" : ""} ${i === state.sellIndex ? "sell" : ""}`}
          >
            <span className="buysell-day-idx">{i}</span>
            <span className="buysell-day-val">{p}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const BuySellStockViz = memo(BuySellStockVizImpl);
