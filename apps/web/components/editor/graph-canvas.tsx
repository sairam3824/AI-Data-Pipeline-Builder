"use client";

import { useCallback, useMemo, useRef, type DragEvent } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type EdgeChange,
  type NodeChange,
  type ReactFlowInstance
} from "reactflow";
import "reactflow/dist/style.css";

import { createNode } from "@/lib/graph";
import { useEditorStore } from "@/lib/editor-store";
import { PipelineNodeCard } from "@/components/editor/pipeline-node-card";

const nodeTypes = {
  pipelineNode: PipelineNodeCard
};

export function GraphCanvas() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const reactFlowRef = useRef<ReactFlowInstance | null>(null);
  const { graph, setNodes, setEdges, setSelectedNodeId, addNode } = useEditorStore();

  const nodes = useMemo(
    () =>
      graph.nodes.map((node) => ({
        id: node.id,
        type: "pipelineNode",
        position: node.position,
        data: {
          type: node.type,
          label: node.label,
          validation: node.validation,
          previewMetadata: node.previewMetadata
        }
      })),
    [graph.nodes]
  );

  const edges = useMemo(
    () =>
      graph.edges.map((edge) => ({
        ...edge,
        animated: false,
        style: { strokeWidth: 2 }
      })),
    [graph.edges]
  );

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      const nextNodes = applyNodeChanges(
        changes,
        graph.nodes.map((node) => ({
          id: node.id,
          position: node.position,
          data: node,
          type: "pipelineNode"
        }))
      ).map((node) => ({
        ...(graph.nodes.find((item) => item.id === node.id)!),
        position: node.position
      }));

      setNodes(nextNodes);
    },
    [graph.nodes, setNodes]
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      const nextEdges = applyEdgeChanges(changes, graph.edges as never) as typeof graph.edges;
      setEdges(nextEdges);
    },
    [graph, setEdges]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges(addEdge({ ...connection, id: crypto.randomUUID() }, graph.edges as never) as typeof graph.edges);
    },
    [graph, setEdges]
  );

  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();

      const type = event.dataTransfer.getData("application/reactflow");
      if (!type || !wrapperRef.current || !reactFlowRef.current) {
        return;
      }

      const bounds = wrapperRef.current.getBoundingClientRect();
      const position = reactFlowRef.current.project({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top
      });

      addNode(createNode(type as never, position));
    },
    [addNode]
  );

  return (
    <div
      ref={wrapperRef}
      className="h-[620px] overflow-hidden rounded-[28px] border border-white/70 bg-white/90"
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
      }}
      onDrop={onDrop}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        onInit={(instance) => {
          reactFlowRef.current = instance;
        }}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={(_, node) => setSelectedNodeId(node.id)}
      >
        <Background gap={18} size={1} />
        <MiniMap pannable zoomable />
        <Controls />
      </ReactFlow>
    </div>
  );
}
