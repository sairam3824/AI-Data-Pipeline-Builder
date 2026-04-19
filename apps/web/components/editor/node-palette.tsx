"use client";

import { nodeDefinitions } from "@/lib/node-catalog";

export function NodePalette() {
  const grouped = ["Sources", "Transforms", "Outputs"].map((category) => ({
    category,
    nodes: nodeDefinitions.filter((node) => node.category === category)
  }));

  return (
    <div className="space-y-6">
      {grouped.map((group) => (
        <div key={group.category}>
          <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {group.category}
          </div>
          <div className="space-y-3">
            {group.nodes.map((node) => {
              const Icon = node.icon;
              return (
                <div
                  key={node.type}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.setData("application/reactflow", node.type);
                    event.dataTransfer.effectAllowed = "move";
                  }}
                  className="cursor-grab rounded-2xl border border-white/70 bg-white/90 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-center gap-3">
                    <div className={`rounded-2xl bg-gradient-to-br ${node.color} p-2 text-white`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">{node.title}</div>
                      <div className="text-xs text-muted-foreground">{node.description}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
