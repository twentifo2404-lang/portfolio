"use client";

import { useState, type CSSProperties } from "react";
import { useNow } from "@/components/websites/motion";
import { Roll } from "@/components/websites/parts";
import { MACHINES, OUTLETS, statusOf, type Machine, type Status } from "./machines";

/**
 * Which machines are free right now, as a status board: one line per machine. A running machine
 * counts down, and the rule under its line fills from left to right as the cycle goes.
 */

const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function Row({ machine, status, index }: { machine: Machine; status: Status | null; index: number }) {
  const state = status?.state ?? "wait";
  const price = machine.kind === "washer" && machine.kg === 22 ? "RM 9" : "RM 5";
  return (
    <li className="ps-row" data-state={state} style={{ "--i": index, "--done": status?.state === "run" ? status.done.toFixed(4) : 0 } as CSSProperties}>
      <span className="ps-row-no">
        <span className="sx-sr">{machine.kind === "washer" ? "Washer" : "Dryer"} </span>
        {machine.id.slice(1).padStart(2, "0")}
      </span>
      <span className="ps-row-kg">{machine.kg} kg</span>
      <span className="ps-row-price">{price}</span>
      <span className="ps-row-state">
        {/* Keyed by state, so the words rise in again when a machine changes over. */}
        <span className="ps-row-say" key={state}>
          {status?.state === "run" && (
            <>
              {machine.kind === "washer" ? "Washing" : "Drying"}
              <span className="ps-row-time">
                <Roll value={clock(status.left)} />
                <span className="sx-sr"> left</span>
              </span>
            </>
          )}
          {status?.state === "done" && "Ready to collect"}
          {status?.state === "free" && "Free"}
          {!status && <span aria-hidden="true">–</span>}
        </span>
        <i className="ps-row-dot" aria-hidden="true" />
      </span>
    </li>
  );
}

export function Board() {
  const now = useNow(1000);
  const [outlet, setOutlet] = useState(0);
  const seconds = now ? Math.floor(now.getTime() / 1000) : null;
  const statuses = MACHINES.map((m) => (seconds === null ? null : statusOf(m, seconds, outlet)));
  const free = statuses.filter((s) => s?.state === "free").length;

  const list = (kind: Machine["kind"]) => {
    const rows = MACHINES.map((m, i) => ({ m, i })).filter(({ m }) => m.kind === kind);
    return (
      <div className="ps-list">
        <h3>
          {kind === "washer" ? "Washers" : "Dryers"}
          <span>
            {kind === "washer" ? "30 minutes a wash" : "25 minutes a round"}
          </span>
        </h3>
        <ul>
          {rows.map(({ m, i }, n) => (
            <Row key={m.id} machine={m} status={statuses[i]} index={n} />
          ))}
        </ul>
      </div>
    );
  };

  return (
    <section id="mesin" className="ps-board" aria-labelledby="ps-board-title">
      <div className="ps-head">
        <h2 id="ps-board-title" className="ps-h2">
          Mesin kosong sekarang
        </h2>
        <p>Free machines, right now. Check before you carry the basket down.</p>
      </div>

      <div className="ps-board-bar">
        <p className="ps-count">
          <strong>{seconds === null ? <span aria-hidden="true">–</span> : <Roll value={String(free)} />}</strong>
          <span>
            of {MACHINES.length} machines are free
            <br />
            at {OUTLETS[outlet].name}
          </span>
        </p>
        <fieldset className="ps-tabs" style={{ "--at": outlet } as CSSProperties}>
          <legend className="sx-sr">Outlet</legend>
          {OUTLETS.map((o, i) => (
            <label key={o.name}>
              <input type="radio" className="sx-sr" name="ps-outlet" checked={outlet === i} onChange={() => setOutlet(i)} />
              <span>{o.name}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="ps-board-lists">
        {list("washer")}
        {list("dryer")}
      </div>
      <p className="ps-board-note">Demo data. On a real site this board reads straight from the machines.</p>
    </section>
  );
}
