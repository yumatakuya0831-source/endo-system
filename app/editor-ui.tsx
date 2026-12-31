"use client";

import { useState, useSyncExternalStore, type KeyboardEvent } from "react";
import "./editor-ui.css";

export type EditorMode = "items" | "bulk" | "search" | "preview";
type Layout = "auto" | "pc" | "touch";
const query = "(pointer: coarse), (max-width: 960px), (any-pointer: coarse) and (max-width: 1400px)";
function subscribe(refresh: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", refresh);
  return () => media.removeEventListener("change", refresh);
}

export function useEditorView() {
  const [mode, setMode] = useState<EditorMode>("items");
  const [layout, setLayout] = useState<Layout>("auto");
  const [line, setLine] = useState("");
  const [filter, setFilter] = useState("");
  const autoTouch = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
  const touch = layout === "auto" ? autoTouch : layout === "touch";
  const single = touch && mode === "items";
  function changeMode(next: EditorMode) {
    setFilter("");
    setMode(next);
  }
  function matches(...fields: string[]) {
    const normalize = (value: string) => value.normalize("NFKC").toLowerCase();
    return normalize(fields.join(" ")).includes(normalize(filter.trim()));
  }
  return { mode, changeMode, single, touch, layout, setLayout, line, setLine, filter, setFilter, matches };
}

export function EditorNav({ view }: { view: ReturnType<typeof useEditorView> }) {
  const modes: [EditorMode, string][] = [["items", view.touch ? "タッチ入力" : "標準編集"], ["bulk", "一括入力"], ["search", "単価検索"], ["preview", "提出前確認"]];
  return <nav className="ue-nav" aria-label="見積編集メニュー">
    {modes.map(([key, text]) => <button key={key} type="button" aria-pressed={view.mode === key} onClick={() => view.changeMode(key)}>{text}</button>)}
    <select aria-label="入力方式" value={view.layout} onChange={e => view.setLayout(e.target.value as Layout)}>
      <option value="auto">自動（{view.touch ? "タッチ" : "PC"}）</option>
      <option value="pc">PC 表示</option><option value="touch">タブレット表示</option>
    </select>
  </nav>;
}

export function LinePicker({ lines, selected, pick }: {
  lines: { id: string; name: string; amount: string }[]; selected: string; pick: (id: string) => void;
}) {
  const index = lines.findIndex(row => row.id === selected);
  if (index < 0) return null;
  return <div className="ue-picker">
    <div className="ue-tools">
      <button type="button" disabled={!index} onClick={() => pick(lines[index - 1].id)}>← 前へ</button>
      <span>{index + 1} / {lines.length}</span>
      <button type="button" disabled={index === lines.length - 1} onClick={() => pick(lines[index + 1].id)}>次へ →</button>
    </div>
    {lines.map(row => <button key={row.id} type="button" aria-pressed={selected === row.id} onClick={() => pick(row.id)}>
      {row.name || "名称未入力"}<small>{row.amount}</small></button>)}
  </div>;
}

export function QuantityStep({ value, change, delta }: { value: number; change: (n: number) => void; delta: 1 | -1 }) {
  return <button className="ue-step" type="button" aria-label={delta === 1 ? "数量を増やす" : "数量を減らす"}
    disabled={delta < 0 && value <= 0} onClick={() => change(Math.max(0, value + delta))}>{delta === 1 ? "＋" : "−"}</button>;
}

// Move only between visible cells in the same column. Native Tab and IME behavior stays intact.
export function nextCell(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== "Enter" || event.nativeEvent.isComposing || !(event.target instanceof HTMLInputElement)) return;
  const input = event.target;
  const cell = input.closest("td, .item-row > span");
  if (!cell || !cell.parentElement) return;
  const column = Array.from(cell.parentElement.children).indexOf(cell);
  const position = Array.from(cell.querySelectorAll("input")).indexOf(input);
  const cells = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("tbody tr, .item-row:not(.item-header)"))
    .map(row => row.children[column]?.querySelectorAll("input")[position])
    .filter(node => node && node.getClientRects().length);
  const current = cells.indexOf(input);
  if (current < 0) return;
  event.preventDefault();
  const next = cells[current + (event.shiftKey ? -1 : 1)];
  if (next) next.focus(); else input.blur();
}
