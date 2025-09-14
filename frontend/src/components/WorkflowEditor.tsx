'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  ReactFlow,
  Node,
  Edge,
  addEdge,
  Background,
  Controls,
  Connection,
  useNodesState,
  useEdgesState,
  MiniMap,
  Handle,
  Position,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useAuth } from '@/app/context/AppContext'
import NodeSelector from './NodeSelector'
import NodeConfig from './NodeConfig'

const nodeTypes = {
  telegram: 'Telegram',
  gmail: 'Gmail'
}

const CustomNode = ({ data, selected }: any) => {
  return (
    <div className={`px-4 py-3 shadow-md rounded-md bg-gray-800 border-2 ${
      selected ? 'border-blue-500' : 'border-gray-600'
    }`}>
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 !bg-blue-500"
      />
      <div className="flex">
        <div className="rounded-full w-12 h-12 flex justify-center items-center bg-gray-700">
          {data.type === 'telegram' ? '📱' : '📧'}
        </div>
        <div className="ml-2">
          <div className="text-lg font-bold text-white">{nodeTypes[data.type as keyof typeof nodeTypes]}</div>
          <div className="text-gray-400 text-xs">{data.label}</div>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 !bg-blue-500"
      />
    </div>
  )
}

interface WorkflowEditorProps {
  workflowId: number
  onBack: () => void
}

export default function WorkflowEditor({ workflowId, onBack }: WorkflowEditorProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [showNodeSelector, setShowNodeSelector] = useState(false)
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)
  const [workflow, setWorkflow] = useState<any>(null)
  const [selectorPosition, setSelectorPosition] = useState({ x: 0, y: 0 })
  const { token } = useAuth()

  const nodeTypesCustom = {
    telegram: CustomNode,
    gmail: CustomNode,
  }

  useEffect(() => {
    fetchWorkflow()
  }, [workflowId])

  const fetchWorkflow = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/workflow/${workflowId}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setWorkflow(data)
        if (data.nodes && data.nodes.length > 0) {
          setNodes(data.nodes)
        }
        if (data.connections && data.connections.length > 0) {
          setEdges(data.connections)
        }
      }
    } catch (error) {
      console.error('Failed to fetch workflow:', error)
    }
  }

  const saveWorkflow = async () => {
    try {
      await fetch(`http://localhost:3001/api/workflow/${workflowId}`, {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: workflow?.title || 'Untitled Workflow',
          nodes,
          connections: edges
        })
      })
      console.log('Workflow saved successfully')
    } catch (error) {
      console.error('Failed to save workflow:', error)
    }
  }

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  )

  const onPaneClick = useCallback((event: any) => {
    // Simple click handler - just capture screen position for selector
    setSelectorPosition({ x: event.clientX, y: event.clientY })
    setShowNodeSelector(true)
  }, [])

  const addNode = (nodeType: string) => {
    // Generate a simple position with some offset to prevent overlap
    const baseX = 100 + (nodes.length * 50)
    const baseY = 100 + (nodes.length * 80)
    
    const newNode: Node = {
      id: `${nodeType}-${Date.now()}`,
      type: nodeType,
      position: { x: baseX, y: baseY },
      data: { 
        type: nodeType, 
        label: `New ${nodeTypes[nodeType as keyof typeof nodeTypes]}`,
        credentialId: null
      },
    }
    
    setNodes((nds) => nds.concat(newNode))
    setShowNodeSelector(false)
    
    // Auto-save after adding node
    setTimeout(saveWorkflow, 500)
  }

  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNode(node)
  }, [])

  const updateNodeData = (nodeId: string, data: any) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, ...data } } : node
      )
    )
    setSelectedNode(null)
    
    // Auto-save after updating node
    setTimeout(saveWorkflow, 500)
  }

  const deleteNode = useCallback((nodeId: string) => {
    setNodes((nds) => nds.filter((node) => node.id !== nodeId))
    setEdges((eds) => eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId))
    
    // Auto-save after deleting node
    setTimeout(saveWorkflow, 500)
  }, [setNodes, setEdges])

  const onNodesDelete = useCallback((nodesToDelete: Node[]) => {
    nodesToDelete.forEach((node) => deleteNode(node.id))
  }, [deleteNode])

  const onEdgesDelete = useCallback((edgesToDelete: Edge[]) => {
    setEdges((eds) => eds.filter((edge) => !edgesToDelete.find((e) => e.id === edge.id)))
    
    // Auto-save after deleting edges
    setTimeout(saveWorkflow, 500)
  }, [setEdges])

  return (
    <div className="h-screen bg-gray-900 flex flex-col">
      <header className="bg-gray-800 shadow z-10">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <button
                onClick={onBack}
                className="mr-4 text-blue-400 hover:text-blue-300 flex items-center"
              >
                ← Back
              </button>
              <h1 className="text-2xl font-bold text-white">
                {workflow?.title || 'Loading...'}
              </h1>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={saveWorkflow}
                className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-md text-sm"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onPaneClick={onPaneClick}
          onNodeClick={onNodeClick}
          onNodesDelete={onNodesDelete}
          onEdgesDelete={onEdgesDelete}
          nodeTypes={nodeTypesCustom}
          fitView
          className="bg-gray-900"
          deleteKeyCode="Delete"
        >
          <Background 
            color="#374151" 
            gap={20} 
            size={1}
          />
          <Controls className="bg-gray-800 border border-gray-600" />
          <MiniMap 
            className="bg-gray-800 border border-gray-600" 
            nodeColor="#1f2937"
            maskColor="rgba(0, 0, 0, 0.2)"
          />
        </ReactFlow>

        {nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center text-gray-400">
              <div className="text-6xl mb-4">+</div>
              <p className="text-lg">Click anywhere to add your first node</p>
              <p className="text-sm mt-2">Choose from Telegram or Gmail nodes</p>
            </div>
          </div>
        )}

        {showNodeSelector && (
          <NodeSelector
            position={selectorPosition}
            onSelect={addNode}
            onClose={() => setShowNodeSelector(false)}
          />
        )}

        {selectedNode && (
          <NodeConfig
            node={selectedNode}
            onSave={(data) => updateNodeData(selectedNode.id, data)}
            onClose={() => setSelectedNode(null)}
          />
        )}
      </div>
    </div>
  )
}