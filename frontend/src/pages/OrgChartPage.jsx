import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ReactFlow, Background, Controls, MiniMap,
  useNodesState, useEdgesState, MarkerType, Panel,
  ReactFlowProvider,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { orgApi } from "@/lib/api";
import { getName, getDomainColor, cn } from "@/lib/utils";

// ── Custom org node — must be defined outside the page component ──
function OrgNode({ data }) {
  const navigate = useNavigate();
  const color = getDomainColor(data.domain);
  const { i18n, t } = useTranslation();
  const lang = i18n.language;

  const handleClick = () => {
    const to = data.tier === "REGIONAL"
      ? `/regional-branches/${data.slug}`
      : `/units/${data.slug}`;
    navigate(to);
  };

  return (
    <div onClick={handleClick} className="cursor-pointer group" title={getName(data, lang === "am" ? "en" : "am")}>
      <div
        className="rounded-xl border-2 bg-white shadow-sm hover:shadow-xl transition-all group-hover:-translate-y-0.5 overflow-hidden"
        style={{ borderColor: color.bg, minWidth: 160, maxWidth: 200 }}
      >
        <div className="h-1.5 w-full" style={{ backgroundColor: color.bg }} />
        <div className="px-3 py-2.5">
          <p className="text-xs font-semibold leading-tight text-gray-900" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {getName(data, lang)}
          </p>
          {lang !== "am" && data.nameAm && (
            <p className="text-[10px] text-gray-500 font-ethiopic mt-0.5 truncate">{data.nameAm}</p>
          )}
          <div className="mt-2">
            <span className="inline-block text-[9px] font-semibold px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: color.bg }}>
              {t(`tiers.${data.tier}`)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

const nodeTypes = { orgNode: OrgNode };

// ── Layout builder — simple horizontal spread per tier ────────
function buildLayout(units) {
  const TIER_Y = {
    GOVERNANCE: 0, EXECUTIVE: 140, EXEC_STAFF: 280,
    DDG_DIVISION: 420, DEPARTMENT: 560, WORK_PROCESS: 700,
    CROSS_CUTTING: 840, REGIONAL: 980,
  };
  const xCounters = {};
  const X_GAP = 220;
  const nodes = [];
  const edges = [];

  for (const unit of units) {
    const tier = unit.tier;
    if (xCounters[tier] === undefined) xCounters[tier] = 0;
    const x = xCounters[tier] * X_GAP;
    xCounters[tier]++;
    const y = TIER_Y[tier] ?? 1120;

    nodes.push({
      id: unit.id,
      type: "orgNode",
      position: { x, y },
      data: { ...unit },
    });

    if (unit.parentId) {
      edges.push({
        id: `e-${unit.parentId}-${unit.id}`,
        source: unit.parentId,
        target: unit.id,
        type: "smoothstep",
        markerEnd: { type: MarkerType.ArrowClosed, width: 10, height: 10 },
        style: { stroke: "#cbd5e1", strokeWidth: 1.5 },
      });
    }
  }

  return { nodes, edges };
}

const DOMAIN_FILTERS = [
  "ALL", "GOVERNANCE", "EXECUTIVE_SUPPORT", "TECHNICAL_REGULATION",
  "INSPECTION_COMPLIANCE", "ADMIN_SUPPORT", "CROSS_CUTTING", "REGIONAL",
];

// ── Inner chart — must be inside ReactFlowProvider ────────────
function ChartInner({ units, loading, activeDomain, t }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    const filtered = activeDomain === "ALL"
      ? units
      : units.filter((u) => u.domain === activeDomain);
    const { nodes: n, edges: e } = buildLayout(filtered);
    setNodes(n);
    setEdges(e);
  }, [units, activeDomain]);

  if (loading) {
    return (
      <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
        {t("common.loading")}
      </div>
    );
  }

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      nodeTypes={nodeTypes}
      fitView
      fitViewOptions={{ padding: 0.15 }}
      minZoom={0.08}
      maxZoom={2}
      proOptions={{ hideAttribution: true }}
    >
      <Background color="#e2e8f0" gap={24} size={1} />
      <Controls showInteractive={false} />
      <MiniMap
        nodeColor={(n) => getDomainColor(n.data?.domain || "GOVERNANCE").bg}
        maskColor="rgba(255,255,255,0.7)"
        style={{ height: 110 }}
      />
      <Panel position="bottom-left">
        <div className="text-xs text-muted-foreground bg-white/95 px-3 py-1.5 rounded-lg border border-border shadow">
          Click any node to open unit workspace · Scroll to zoom · Drag to pan
        </div>
      </Panel>
    </ReactFlow>
  );
}

// ── Page ──────────────────────────────────────────────────────
export default function OrgChartPage() {
  const { t } = useTranslation();
  const [allUnits, setAllUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeDomain, setActiveDomain] = useState("ALL");

  useEffect(() => {
    orgApi.list()
      .then(({ data }) => setAllUnits(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="h-[calc(100vh-3.5rem)] flex flex-col">
      {/* Header + filters */}
      <div className="border-b border-border bg-card px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
        <div>
          <h1 className="text-xl font-bold">{t("orgChart.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("orgChart.subtitle")}</p>
        </div>
        <div className="flex gap-2 flex-wrap sm:ml-auto">
          {DOMAIN_FILTERS.map((d) => {
            const color = d !== "ALL" ? getDomainColor(d) : null;
            const active = activeDomain === d;
            return (
              <button
                key={d}
                onClick={() => setActiveDomain(d)}
                className={cn(
                  "px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all",
                  active ? "text-white border-transparent" : "border-border text-muted-foreground hover:bg-accent"
                )}
                style={active && color ? { backgroundColor: color.bg, borderColor: color.bg } : {}}
              >
                {d === "ALL" ? t("orgChart.all") : t(`domains.${d}`)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative">
        <ReactFlowProvider>
          <ChartInner units={allUnits} loading={loading} activeDomain={activeDomain} t={t} />
        </ReactFlowProvider>
      </div>
    </div>
  );
}
