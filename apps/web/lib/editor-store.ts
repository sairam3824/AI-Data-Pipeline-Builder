"use client";

import type { PreviewResult, PipelineEdge, PipelineGraph, PipelineNode } from "@pipeline/types";
import { create } from "zustand";

type SaveStatus = "idle" | "saving" | "saved" | "error";

type EditorState = {
  pipelineId: string | null;
  name: string;
  description: string;
  graph: PipelineGraph;
  selectedNodeId: string | null;
  preview: PreviewResult | null;
  logs: string[];
  saveStatus: SaveStatus;
  setInitialState: (payload: {
    pipelineId: string | null;
    name: string;
    description: string;
    graph: PipelineGraph;
  }) => void;
  setPipelineId: (pipelineId: string | null) => void;
  setName: (name: string) => void;
  setDescription: (description: string) => void;
  setNodes: (nodes: PipelineNode[]) => void;
  setEdges: (edges: PipelineEdge[]) => void;
  updateNode: (nodeId: string, updater: (node: PipelineNode) => PipelineNode) => void;
  addNode: (node: PipelineNode) => void;
  removeNode: (nodeId: string) => void;
  setSelectedNodeId: (nodeId: string | null) => void;
  setPreview: (preview: PreviewResult | null) => void;
  appendLog: (log: string) => void;
  clearLogs: () => void;
  setSaveStatus: (status: SaveStatus) => void;
};

export const useEditorStore = create<EditorState>((set) => ({
  pipelineId: null,
  name: "",
  description: "",
  graph: {
    nodes: [],
    edges: [],
    viewport: { x: 0, y: 0, zoom: 1 }
  },
  selectedNodeId: null,
  preview: null,
  logs: [],
  saveStatus: "idle",
  setInitialState: ({ pipelineId, name, description, graph }) =>
    set({
      pipelineId,
      name,
      description,
      graph,
      selectedNodeId: graph.nodes[0]?.id ?? null,
      preview: null,
      logs: [],
      saveStatus: "idle"
    }),
  setPipelineId: (pipelineId) => set({ pipelineId }),
  setName: (name) => set({ name, saveStatus: "idle" }),
  setDescription: (description) => set({ description, saveStatus: "idle" }),
  setNodes: (nodes) =>
    set((state) => ({
      graph: {
        ...state.graph,
        nodes
      },
      saveStatus: "idle"
    })),
  setEdges: (edges) =>
    set((state) => ({
      graph: {
        ...state.graph,
        edges
      },
      saveStatus: "idle"
    })),
  updateNode: (nodeId, updater) =>
    set((state) => ({
      graph: {
        ...state.graph,
        nodes: state.graph.nodes.map((node) => (node.id === nodeId ? updater(node) : node))
      },
      saveStatus: "idle"
    })),
  addNode: (node) =>
    set((state) => ({
      graph: {
        ...state.graph,
        nodes: [...state.graph.nodes, node]
      },
      selectedNodeId: node.id,
      saveStatus: "idle"
    })),
  removeNode: (nodeId) =>
    set((state) => ({
      graph: {
        ...state.graph,
        nodes: state.graph.nodes.filter((node) => node.id !== nodeId),
        edges: state.graph.edges.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
      },
      selectedNodeId:
        state.selectedNodeId === nodeId ? state.graph.nodes[0]?.id ?? null : state.selectedNodeId,
      saveStatus: "idle"
    })),
  setSelectedNodeId: (selectedNodeId) => set({ selectedNodeId }),
  setPreview: (preview) => set({ preview }),
  appendLog: (log) => set((state) => ({ logs: [...state.logs, log] })),
  clearLogs: () => set({ logs: [] }),
  setSaveStatus: (saveStatus) => set({ saveStatus })
}));
