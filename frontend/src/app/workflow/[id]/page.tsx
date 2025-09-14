"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  ReactFlowProvider,
  useReactFlow,
  Panel,
  NodeTypes,
  Handle,
  Position,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  Plus,
  Save,
  Play,
  Settings,
  MessageSquare,
  Mail,
  Zap,
  MoreVertical,
  Trash2,
  Copy,
  Edit3,
} from "lucide-react";
import { useParams } from "next/navigation";

interface NodeData {
  label: string;
  type: "telegram" | "gmail" | "trigger" | "start";
  config?: any;
  credentialId?: number;
}

interface WorkflowNode extends Node {
  data: NodeData;
}

// Custom Node Components
const StartNode = ({
  data,
  selected,
}: {
  data: NodeData;
  selected: boolean;
}) => (
  <div
    className={`relative bg-white rounded-lg border-2 shadow-sm min-w-[200px] ${
      selected ? "border-blue-500 shadow-lg" : "border-gray-200"
    }`}
  >
    <div className="flex items-center p-3 bg-gray-50 rounded-t-lg border-b">
      <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
        <Zap className="w-5 h-5 text-green-600" />
      </div>
      <div className="flex-1">
        <div className="font-medium text-gray-900">Manual Trigger</div>
        <div className="text-xs text-gray-500">Click to test workflow</div>
      </div>
    </div>
    <div className="p-3">
      <button className="w-full px-3 py-2 bg-green-50 hover:bg-green-100 text-green-700 rounded-md text-sm border border-green-200">
        Execute Workflow
      </button>
    </div>
    <Handle
      type="source"
      position={Position.Right}
      className="w-3 h-3 bg-gray-400"
    />
  </div>
);

const TelegramNode = ({
  data,
  selected,
}: {
  data: NodeData;
  selected: boolean;
}) => (
  <div
    className={`relative bg-white rounded-lg border-2 shadow-sm min-w-[200px] ${
      selected ? "border-blue-500 shadow-lg" : "border-gray-200"
    }`}
  >
    <Handle
      type="target"
      position={Position.Left}
      className="w-3 h-3 bg-gray-400"
    />
    <div className="flex items-center p-3 bg-blue-50 rounded-t-lg border-b">
      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
        <MessageSquare className="w-5 h-5 text-blue-600" />
      </div>
      <div className="flex-1">
        <div className="font-medium text-gray-900">Telegram</div>
        <div className="text-xs text-gray-500">Send message</div>
      </div>
      <button className="p-1 hover:bg-blue-100 rounded">
        <MoreVertical className="w-4 h-4 text-gray-500" />
      </button>
    </div>
    <div className="p-3 space-y-2">
      <div className="text-xs text-gray-500">Chat ID</div>
      <input
        type="text"
        placeholder="@username or chat_id"
        className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:border-blue-500"
      />
      <div className="text-xs text-gray-500">Message</div>
      <textarea
        placeholder="Enter your message..."
        rows={2}
        className="w-full px-2 py-1 text-sm border rounded resize-none focus:outline-none focus:border-blue-500"
      />
    </div>
    <Handle
      type="source"
      position={Position.Right}
      className="w-3 h-3 bg-gray-400"
    />
  </div>
);

const GmailNode = ({
  data,
  selected,
}: {
  data: NodeData;
  selected: boolean;
}) => (
  <div
    className={`relative bg-white rounded-lg border-2 shadow-sm min-w-[200px] ${
      selected ? "border-blue-500 shadow-lg" : "border-gray-200"
    }`}
  >
    <Handle
      type="target"
      position={Position.Left}
      className="w-3 h-3 bg-gray-400"
    />
    <div className="flex items-center p-3 bg-red-50 rounded-t-lg border-b">
      <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center mr-3">
        <Mail className="w-5 h-5 text-red-600" />
      </div>
      <div className="flex-1">
        <div className="font-medium text-gray-900">Gmail</div>
        <div className="text-xs text-gray-500">Send email</div>
      </div>
      <button className="p-1 hover:bg-red-100 rounded">
        <MoreVertical className="w-4 h-4 text-gray-500" />
      </button>
    </div>
    <div className="p-3 space-y-2">
      <div className="text-xs text-gray-500">To</div>
      <input
        type="email"
        placeholder="recipient@email.com"
        className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:border-red-500"
      />
      <div className="text-xs text-gray-500">Subject</div>
      <input
        type="text"
        placeholder="Email subject"
        className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:border-red-500"
      />
      <div className="text-xs text-gray-500">Body</div>
      <textarea
        placeholder="Email content..."
        rows={3}
        className="w-full px-2 py-1 text-sm border rounded resize-none focus:outline-none focus:border-red-500"
      />
    </div>
    <Handle
      type="source"
      position={Position.Right}
      className="w-3 h-3 bg-gray-400"
    />
  </div>
);

const nodeTypes: NodeTypes = {
  start: StartNode,
  telegram: TelegramNode,
  gmail: GmailNode,
};

const AddNodeButton = ({
  position,
  onAddNode,
}: {
  position: { x: number; y: number };
  onAddNode: (type: string, position: { x: number; y: number }) => void;
}) => {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div
      className="absolute z-10"
      style={{ left: position.x - 75, top: position.y - 75 }}
    >
      {!showMenu ? (
        <button
          onClick={() => setShowMenu(true)}
          className="w-[150px] h-[150px] border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 hover:border-gray-400 flex flex-col items-center justify-center transition-colors group"
        >
          <Plus className="w-8 h-8 text-gray-400 group-hover:text-gray-600 mb-2" />
          <span className="text-sm text-gray-500 group-hover:text-gray-700">
            Add first step...
          </span>
        </button>
      ) : (
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-2 min-w-[200px]">
          <div className="text-xs font-medium text-gray-500 mb-2 px-2">
            TRIGGERS
          </div>
          <button
            onClick={() => {
              onAddNode("start", position);
              setShowMenu(false);
            }}
            className="w-full flex items-center p-2 hover:bg-gray-50 rounded text-left"
          >
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
              <Zap className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <div className="text-sm font-medium">Manual Trigger</div>
              <div className="text-xs text-gray-500">
                Manually execute workflow
              </div>
            </div>
          </button>

          <div className="text-xs font-medium text-gray-500 mb-2 mt-3 px-2">
            ACTIONS
          </div>
          <button
            onClick={() => {
              onAddNode("telegram", position);
              setShowMenu(false);
            }}
            className="w-full flex items-center p-2 hover:bg-gray-50 rounded text-left"
          >
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
              <MessageSquare className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <div className="text-sm font-medium">Telegram</div>
              <div className="text-xs text-gray-500">
                Send messages to Telegram
              </div>
            </div>
          </button>

          <button
            onClick={() => {
              onAddNode("gmail", position);
              setShowMenu(false);
            }}
            className="w-full flex items-center p-2 hover:bg-gray-50 rounded text-left"
          >
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center mr-3">
              <Mail className="w-4 h-4 text-red-600" />
            </div>
            <div>
              <div className="text-sm font-medium">Gmail</div>
              <div className="text-xs text-gray-500">Send emails via Gmail</div>
            </div>
          </button>

          <div className="border-t mt-2 pt-2">
            <button
              onClick={() => setShowMenu(false)}
              className="w-full text-xs text-gray-500 hover:text-gray-700 py-1"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const WorkflowEditor: React.FC = () => {
  const params = useParams();
  const workflowId = params.id as string;
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [workflow, setWorkflow] = useState<any>(null);
  const [showAddButton, setShowAddButton] = useState(true);
  const [addButtonPosition, setAddButtonPosition] = useState({
    x: 400,
    y: 300,
  });
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);

  const { getViewport, screenToFlowPosition } = useReactFlow();
  const userId = 1;

  useEffect(() => {
    loadWorkflow();
  }, [workflowId]);

  useEffect(() => {
    setShowAddButton(nodes.length === 0);
  }, [nodes]);

  const loadWorkflow = async () => {
    try {
      const response = await fetch(
        `http://localhost:3001/api/workflow/${workflowId}`,
      );
      const data = await response.json();
      setWorkflow(data);

      if (data.nodes && data.nodes.length > 0) {
        setNodes(data.nodes);
        setEdges(data.connections || []);
        setShowAddButton(false);
      } else {
        // Initialize with empty state and show add button
        setShowAddButton(true);
      }
    } catch (error) {
      console.error("Failed to load workflow:", error);
    }
  };

  const onConnect = useCallback(
    (params: Connection | Edge) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  );

  const onAddNode = useCallback(
    (type: string, position: { x: number; y: number }) => {
      const newNode: WorkflowNode = {
        id: `${type}-${Date.now()}`,
        type: type as any,
        position,
        data: { label: `${type} node`, type: type as any },
      };

      setNodes((nds) => [...nds, newNode]);
      setShowAddButton(false);
    },
    [setNodes],
  );

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNodes([node.id]);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNodes([]);
  }, []);

  const onNodesDelete = useCallback(
    (deleted: Node[]) => {
      if (nodes.length - deleted.length === 0) {
        setShowAddButton(true);
      }
    },
    [nodes.length],
  );

  const saveWorkflow = async () => {
    try {
      await fetch(`http://localhost:3001/api/workflow/${workflowId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: workflow?.title || "Untitled Workflow",
          nodes,
          connections: edges,
          enabled: true,
        }),
      });

      // Show success feedback
      const saveBtn = document.getElementById("save-btn");
      if (saveBtn) {
        const originalText = saveBtn.textContent;
        saveBtn.textContent = "Saved!";
        saveBtn.classList.add("bg-green-600");
        setTimeout(() => {
          saveBtn.textContent = originalText;
          saveBtn.classList.remove("bg-green-600");
        }, 2000);
      }
    } catch (error) {
      alert("Failed to save workflow");
    }
  };

  const addNodeFromToolbar = () => {
    const viewport = getViewport();
    const centerX = (window.innerWidth / 2 - viewport.x) / viewport.zoom;
    const centerY = (window.innerHeight / 2 - viewport.y) / viewport.zoom;

    setAddButtonPosition({ x: centerX, y: centerY });
    setShowAddButton(true);
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Top Toolbar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-semibold text-gray-900">
            {workflow?.title || "Loading..."}
          </h1>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
            <span className="text-sm text-gray-500">Inactive</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={addNodeFromToolbar}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Node</span>
          </button>

          <button
            id="save-btn"
            onClick={saveWorkflow}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center space-x-2 text-sm transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Save</span>
          </button>

          <button className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center space-x-2 text-sm">
            <Play className="w-4 h-4" />
            <span>Execute</span>
          </button>

          <button className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* React Flow Canvas */}
      <div className="flex-1 relative" ref={reactFlowWrapper}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          onNodesDelete={onNodesDelete}
          nodeTypes={nodeTypes}
          fitView={false}
          className="bg-gray-50"
          defaultViewport={{ x: 0, y: 0, zoom: 1 }}
          minZoom={0.1}
          maxZoom={2}
          snapToGrid={true}
          snapGrid={[15, 15]}
        >
          <Controls className="bg-white border border-gray-300 rounded-lg shadow-sm" />
          <MiniMap
            className="bg-white border border-gray-300 rounded-lg shadow-sm"
            maskColor="rgba(0, 0, 0, 0.1)"
          />
          <Background variant="dots" gap={20} size={1} color="#e5e7eb" />

          {/* Add Node Button */}
          {showAddButton && (
            <AddNodeButton position={addButtonPosition} onAddNode={onAddNode} />
          )}

          {/* Bottom Panel */}
          <Panel
            position="bottom-center"
            className="bg-white border border-gray-300 rounded-lg shadow-sm p-2 m-4"
          >
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <span>{nodes.length} nodes</span>
              <span>{edges.length} connections</span>
              <span>Last saved: Never</span>
            </div>
          </Panel>
        </ReactFlow>
      </div>
    </div>
  );
};

export default function WorkflowPage() {
  return (
    <ReactFlowProvider>
      <WorkflowEditor />
    </ReactFlowProvider>
  );
}
