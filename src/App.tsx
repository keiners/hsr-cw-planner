import { useEffect, useMemo, useState } from "react";
import type { DragEvent } from "react";
import { loadGameData } from "./data";
import type { Bond, Character, GameData, LineupLane } from "./types";

const COSTS = [1, 2, 3, 4, 5, 7];
const ON_FIELD_LIMIT = 4;
const OFF_FIELD_LIMIT = 9;

function costsOf(character: Character): number[] {
  return Array.isArray(character.cost) ? character.cost : [character.cost];
}

function costLabel(character: Character): string {
  return costsOf(character).join(" / ");
}

function initials(name: string): string {
  return name
    .replace(/[•★]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function App() {
  const [gameData, setGameData] = useState<GameData | null>(null);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [selectedBonds, setSelectedBonds] = useState<string[]>([]);
  const [selectedCosts, setSelectedCosts] = useState<number[]>([]);
  const [bondMatch, setBondMatch] = useState<"any" | "all">("any");
  const [onField, setOnField] = useState<string[]>([]);
  const [offField, setOffField] = useState<string[]>([]);
  const [showAllBonds, setShowAllBonds] = useState(false);

  useEffect(() => {
    loadGameData().then(setGameData).catch((error: unknown) => {
      setLoadError(error instanceof Error ? error.message : "Unknown data loading error.");
    });
  }, []);

  const characterById = useMemo(
    () => new Map((gameData?.characters ?? []).map((character) => [character.id, character])),
    [gameData],
  );
  const selectedIds = useMemo(() => new Set([...onField, ...offField]), [onField, offField]);
  const lineupIds = useMemo(() => [...onField, ...offField], [onField, offField]);

  const visibleCharacters = useMemo(() => {
    if (!gameData) return [];
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return gameData.characters
      .filter((character) => !selectedIds.has(character.id))
      .filter((character) => !normalizedQuery || character.name.toLocaleLowerCase().includes(normalizedQuery))
      .filter((character) => selectedCosts.length === 0 || costsOf(character).some((cost) => selectedCosts.includes(cost)))
      .filter((character) => {
        if (selectedBonds.length === 0) return true;
        const matches = selectedBonds.filter((bondId) => character.bonds.includes(bondId)).length;
        return bondMatch === "all" ? matches === selectedBonds.length : matches > 0;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [gameData, query, selectedBonds, selectedCosts, bondMatch, selectedIds]);

  const bondStats = useMemo(() => {
    if (!gameData) return [];
    return gameData.bonds
      .filter((bond) => bond.members.length > 0)
      .map((bond) => {
        const count = lineupIds.filter((id) => {
          const character = characterById.get(id);
          return character ? character.bonds.includes(bond.id) : false;
        }).length;
        const activeThresholds = bond.thresholds.filter((threshold) => threshold.count <= count);
        const active = activeThresholds.at(-1);
        const next = bond.thresholds.find((threshold) => threshold.count > count);
        return { bond, count, active, next };
      })
      .filter((entry) => showAllBonds || entry.count > 0 || selectedBonds.includes(entry.bond.id))
      .sort((a, b) => {
        if (Boolean(a.active) !== Boolean(b.active)) return a.active ? -1 : 1;
        if (a.count !== b.count) return b.count - a.count;
        return a.bond.name.localeCompare(b.bond.name);
      });
  }, [gameData, lineupIds, characterById, showAllBonds, selectedBonds]);

  const toggleBond = (id: string) => {
    setSelectedBonds((current) => current.includes(id)
      ? current.filter((bondId) => bondId !== id)
      : [...current, id]);
  };

  const toggleCost = (cost: number) => {
    setSelectedCosts((current) => current.includes(cost)
      ? current.filter((value) => value !== cost)
      : [...current, cost]);
  };

  const addCharacter = (id: string, lane?: LineupLane) => {
    if (selectedIds.has(id) || lineupIds.length >= ON_FIELD_LIMIT + OFF_FIELD_LIMIT) return;
    if (lane === "onField") {
      if (onField.length < ON_FIELD_LIMIT) setOnField((current) => [...current, id]);
      return;
    }
    if (lane === "offField") {
      if (offField.length < OFF_FIELD_LIMIT) setOffField((current) => [...current, id]);
      return;
    }
    if (onField.length < ON_FIELD_LIMIT) setOnField((current) => [...current, id]);
    else if (offField.length < OFF_FIELD_LIMIT) setOffField((current) => [...current, id]);
  };

  const removeCharacter = (id: string) => {
    setOnField((current) => current.filter((characterId) => characterId !== id));
    setOffField((current) => current.filter((characterId) => characterId !== id));
  };

  const moveCharacter = (id: string, target: LineupLane) => {
    const alreadyInTarget = target === "onField" ? onField.includes(id) : offField.includes(id);
    if (alreadyInTarget) return;
    const targetCount = target === "onField" ? onField.length : offField.length;
    const targetLimit = target === "onField" ? ON_FIELD_LIMIT : OFF_FIELD_LIMIT;
    if (targetCount >= targetLimit) return;
    removeCharacter(id);
    if (target === "onField") setOnField((current) => [...current, id]);
    else setOffField((current) => [...current, id]);
  };

  const handleDrop = (event: DragEvent<HTMLElement>, lane: LineupLane) => {
    event.preventDefault();
    const id = event.dataTransfer.getData("text/plain");
    if (id) {
      if (selectedIds.has(id)) moveCharacter(id, lane);
      else addCharacter(id, lane);
    }
  };

  const handleRosterDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    const id = event.dataTransfer.getData("text/plain");
    if (id && selectedIds.has(id)) removeCharacter(id);
  };

  const reset = () => {
    setOnField([]);
    setOffField([]);
    setSelectedBonds([]);
    setSelectedCosts([]);
    setQuery("");
    setBondMatch("any");
  };

  if (loadError) {
    return <main className="page-shell"><div className="error-panel"><strong>Could not load Currency Wars data</strong><p>{loadError}</p><button className="button" onClick={() => window.location.reload()}>Retry</button></div></main>;
  }
  if (!gameData) {
    return <main className="page-shell"><div className="loading-state"><span className="loader" /><span>Loading Currency Wars data…</span></div></main>;
  }

  const factionBonds = gameData.bonds.filter((bond) => bond.type === "faction" && bond.members.length > 0);
  const schoolBonds = gameData.bonds.filter((bond) => bond.type === "school" && bond.members.length > 0);
  const independentBonds = gameData.bonds.filter((bond) => bond.type === "independent" && bond.members.length > 0);

  return (
    <main className="page-shell">
      <header className="topbar">
        <div className="brand-mark">CW</div>
        <div className="brand-copy">
          <div className="eyebrow">HONKAI: STAR RAIL · {gameData.season.toUpperCase()}</div>
          <h1>Currency Wars <span>Planner</span></h1>
        </div>
        <div className="topbar-meta">
          <span className="version-pill">VERSION {gameData.version}</span>
          <span className="saved-indicator"><i /> Local session</span>
        </div>
      </header>

      <div className="workspace">
        <section
          className="panel roster-panel"
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleRosterDrop}
        >
          <div className="panel-heading">
            <div>
              <span className="section-kicker">ROSTER</span>
              <h2>Choose characters</h2>
            </div>
            <span className="count-pill">{visibleCharacters.length} available</span>
          </div>

          <label className="search-box">
            <span className="search-symbol">⌕</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search characters…" />
            {query && <button aria-label="Clear search" onClick={() => setQuery("")}>×</button>}
          </label>

          <div className="filter-section">
            <div className="filter-label"><span>Recruitment cost</span><span className="muted">Select multiple</span></div>
            <div className="cost-filters">
              {COSTS.map((cost) => (
                <button key={cost} className={selectedCosts.includes(cost) ? "cost-chip selected" : "cost-chip"} onClick={() => toggleCost(cost)}>
                  <span className="coin">✦</span>{cost}
                </button>
              ))}
              {selectedCosts.length > 0 && <button className="clear-filter" onClick={() => setSelectedCosts([])}>Clear</button>}
            </div>
          </div>

          <div className="filter-section bond-filter-section">
            <div className="filter-label"><span>Bond filters</span><span className="muted">{selectedBonds.length} selected</span></div>
            <div className="match-toggle" role="group" aria-label="Bond filter matching">
              <button className={bondMatch === "any" ? "active" : ""} onClick={() => setBondMatch("any")}>ANY selected</button>
              <button className={bondMatch === "all" ? "active" : ""} onClick={() => setBondMatch("all")}>ALL selected</button>
            </div>
            <div className="bond-filter-list">
              <div className="bond-group-label">FACTIONS</div>
              <div className="bond-chips">
                {factionBonds.map((bond) => <BondFilter key={bond.id} bond={bond} selected={selectedBonds.includes(bond.id)} onToggle={toggleBond} />)}
              </div>
              <div className="bond-group-label school-label">SCHOOLS</div>
              <div className="bond-chips">
                {schoolBonds.map((bond) => <BondFilter key={bond.id} bond={bond} selected={selectedBonds.includes(bond.id)} onToggle={toggleBond} />)}
              </div>
              <div className="bond-group-label school-label">INDEPENDENT</div>
              <div className="bond-chips">
                {independentBonds.map((bond) => <BondFilter key={bond.id} bond={bond} selected={selectedBonds.includes(bond.id)} onToggle={toggleBond} />)}
              </div>
            </div>
            {selectedBonds.length > 0 && <button className="clear-bonds" onClick={() => setSelectedBonds([])}>Clear bond filters</button>}
          </div>

          <div className="roster-divider">
            <span>CHARACTERS</span><span>{visibleCharacters.length} results</span>
          </div>
          <div className="character-grid">
            {visibleCharacters.map((character) => (
              <button
                key={character.id}
                className="character-card"
                aria-label={`Add ${character.name} to lineup. Hover or focus for Bond details.`}
                onClick={() => addCharacter(character.id)}
                draggable
                onDragStart={(event) => event.dataTransfer.setData("text/plain", character.id)}
              >
                <span className="character-info-trigger" tabIndex={0}>
                  <span className="character-placeholder">{initials(character.name)}</span>
                  <span className="character-name">{character.name}</span>
                  <CharacterBondTooltip character={character} bonds={gameData.bonds} />
                </span>
                <PositionIndicator position={character.positioning} />
                <span className="character-cost"><span>✦</span> {costLabel(character)}</span>
                <span className="add-mark">+</span>
              </button>
            ))}
            {visibleCharacters.length === 0 && <div className="empty-results">No characters match these filters.</div>}
          </div>
          <p className="roster-hint">Select a character to add it. Drag a lineup character here to remove it, or drag roster characters into a specific lineup section.</p>
        </section>

        <section className="right-column">
          <section className="panel lineup-panel">
            <div className="panel-heading">
              <div>
                <span className="section-kicker">YOUR TEAM</span>
                <h2>Lineup</h2>
              </div>
              <div className="lineup-count">{lineupIds.length}<span> / 13</span></div>
            </div>
            <div className="lineup-summary">
              <span>{onField.length} on-field</span><b>·</b><span>{offField.length} off-field</span>
              <button className="text-button" onClick={reset} disabled={lineupIds.length === 0 && selectedBonds.length === 0 && selectedCosts.length === 0 && !query}>Reset</button>
            </div>
            <LineupLaneView
              title="On-field"
              subtitle="Core combat positions"
              lane="onField"
              ids={onField}
              limit={ON_FIELD_LIMIT}
              characterById={characterById}
              bonds={gameData.bonds}
              onRemove={removeCharacter}
              onDrop={handleDrop}
              onMove={moveCharacter}
            />
            <LineupLaneView
              title="Off-field"
              subtitle="Support positions"
              lane="offField"
              ids={offField}
              limit={OFF_FIELD_LIMIT}
              characterById={characterById}
              bonds={gameData.bonds}
              onRemove={removeCharacter}
              onDrop={handleDrop}
              onMove={moveCharacter}
            />
            {lineupIds.length === 0 && <div className="lineup-empty-note">Build your lineup by selecting characters from the roster.</div>}
          </section>

          <section className="panel bond-panel">
            <div className="panel-heading bond-panel-heading">
              <div>
                <span className="section-kicker">LIVE SYNERGY</span>
                <h2>Bond activation</h2>
              </div>
              <button className="text-button" onClick={() => setShowAllBonds((value) => !value)}>
                {showAllBonds ? "Active only" : "Show all bonds"}
              </button>
            </div>
            {bondStats.length === 0 ? (
              <div className="bond-empty">Add characters to see their bond progress.</div>
            ) : (
              <div className="bond-status-list">
                {bondStats.map(({ bond, count, active, next }) => (
                  <BondStatus key={bond.id} bond={bond} count={count} activeCount={active?.count} nextCount={next?.count} />
                ))}
              </div>
            )}
            <div className="bond-legend"><span><i className="legend-active" /> Threshold reached</span><span><i className="legend-next" /> Next threshold</span></div>
          </section>
        </section>
      </div>
      <footer className="footer-note">Personal planning tool · Data for Currency Wars {gameData.version} · Character artwork placeholders</footer>
    </main>
  );
}

function PositionIndicator({ position }: { position?: Character["positioning"] }) {
  const label = position === "onField" ? "On-field preferred" : position === "offField" ? "Off-field preferred" : position === "both" ? "On-field and off-field" : "Position not verified";
  return <span className={"position-indicator " + (position ?? "unknown")} title={label} aria-label={label}><i className="position-top" /><i className="position-bottom" /></span>;
}

function CharacterBondTooltip({ character, bonds }: { character: Character; bonds: Bond[] }) {
  const characterBonds = character.bonds
    .map((bondId) => bonds.find((bond) => bond.id === bondId))
    .filter((bond): bond is Bond => Boolean(bond));

  return (
    <span className="character-details" aria-hidden="true">
      {characterBonds.map((bond) => <span className="character-bond-name" key={bond.id}>{bond.name}</span>)}
      {character.roles && character.roles.length > 0 && (
        <span className="character-role-list">
          {character.roles.map((role) => <span key={role}>{role}</span>)}
        </span>
      )}
    </span>
  );
}

function BondFilter({ bond, selected, onToggle }: { bond: Bond; selected: boolean; onToggle: (id: string) => void }) {
  return (
    <button className={selected ? "bond-chip selected" : "bond-chip"} onClick={() => onToggle(bond.id)} aria-pressed={selected}>
      <span className={`bond-dot ${bond.type}`} />{bond.name}
    </button>
  );
}

function LineupLaneView({
  title, subtitle, lane, ids, limit, characterById, bonds, onRemove, onDrop, onMove,
}: {
  title: string;
  subtitle: string;
  lane: LineupLane;
  ids: string[];
  limit: number;
  characterById: Map<string, Character>;
  bonds: Bond[];
  onRemove: (id: string) => void;
  onDrop: (event: DragEvent<HTMLElement>, lane: LineupLane) => void;
  onMove: (id: string, lane: LineupLane) => void;
}) {
  const [dragOver, setDragOver] = useState(false);
  return (
    <section
      className={dragOver ? "lane-section drag-over" : "lane-section"}
      onDragOver={(event) => { event.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(event) => { onDrop(event, lane); setDragOver(false); }}
    >
      <div className="lane-heading"><div><h3>{title}</h3><span>{subtitle}</span></div><span className="lane-capacity">{ids.length} / {limit}</span></div>
      <div className={`lane-slots ${lane}`}>
        {ids.map((id) => {
          const character = characterById.get(id);
          if (!character) return null;
          return (
            <div key={id} className="lineup-character" draggable onDragStart={(event) => event.dataTransfer.setData("text/plain", id)}>
              <span className="lineup-info-trigger" tabIndex={0}>
                <span className="lineup-avatar">{initials(character.name)}</span>
                <span className="lineup-character-name">{character.name}</span>
                <CharacterBondTooltip character={character} bonds={bonds} />
              </span>
              <PositionIndicator position={character.positioning} />
              <span className="lineup-character-cost">✦ {costLabel(character)}</span>
              <button className="remove-character" onClick={() => onRemove(id)} aria-label={`Remove ${character.name}`}>×</button>
              <button className="move-character" onClick={() => onMove(id, lane === "onField" ? "offField" : "onField")} aria-label={`Move ${character.name}`}>⇄</button>
            </div>
          );
        })}
        {Array.from({ length: limit - ids.length }, (_, index) => (
          <div key={`empty-${index}`} className="drop-slot"><span>＋</span><small>Empty</small></div>
        ))}
      </div>
    </section>
  );
}

function BondStatus({ bond, count, activeCount, nextCount }: { bond: Bond; count: number; activeCount?: number; nextCount?: number }) {
  const progress = nextCount
    ? Math.min(100, (count / nextCount) * 100)
    : 100;
  return (
    <article className={activeCount ? "bond-status active" : "bond-status"}>
      <div className="bond-status-main">
        <div className="bond-info-trigger" tabIndex={0}>
          <span className={`bond-emblem ${bond.type}`}>{bond.type === "faction" ? "F" : bond.type === "school" ? "S" : "I"}</span>
          <div className="bond-status-copy">
            <strong>{bond.name}</strong>
            <span>{bond.type} bond</span>
          </div>
          <div className="bond-description-tooltip">
            <strong>{bond.name}</strong>
            <p>{bond.effect}</p>
            {bond.thresholds.some((threshold) => threshold.effect) && (
              <div className="bond-tooltip-effects">
                {bond.thresholds.filter((threshold) => threshold.effect).map((threshold) => (
                  <p key={threshold.count}><b>{threshold.count}:</b> {threshold.effect}</p>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="bond-status-count">{count}<small> / {bond.members.length}</small></div>
      </div>
      <div className="bond-progress-track"><span style={{ width: `${progress}%` }} /></div>
      <div className="bond-breakpoints" aria-label={`Bond breakpoints: ${bond.thresholds.map((threshold) => threshold.count).join(", ")}`}>
        {bond.thresholds.map((threshold) => (
          <span key={threshold.count} className={count >= threshold.count ? "bond-breakpoint reached" : "bond-breakpoint"}>
            {threshold.count}
          </span>
        ))}
      </div>
    </article>
  );
}

export default App;