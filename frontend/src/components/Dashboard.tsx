"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/app/context/AppContext";
import WorkflowEditor from "@/components/WorkflowEditor";

interface Workflow {
  id: number;
  title: string;
  enabled: boolean;
  createdAt: string;
}

export default function Dashboard() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const { token, logout } = useAuth();

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const fetchWorkflows = async () => {
    try {
      const response = await fetch("http://localhost:3001/api/workflow", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        setWorkflows(data);
      }
    } catch (error) {
      console.error("Failed to fetch workflows:", error);
    } finally {
      setLoading(false);
    }
  };

  const createNewWorkflow = async () => {
    try {
      const response = await fetch("http://localhost:3001/api/workflow", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: "New Workflow",
          nodes: [],
          connections: [],
        }),
      });

      if (response.ok) {
        const newWorkflow = await response.json();
        setWorkflows([...workflows, newWorkflow]);
        setSelectedWorkflow(newWorkflow.id);
      }
    } catch (error) {
      console.error("Failed to create workflow:", error);
    }
  };

  if (selectedWorkflow) {
    return (
      <WorkflowEditor
        workflowId={selectedWorkflow}
        onBack={() => setSelectedWorkflow(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <header className="bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold">Workflow Automation</h1>
            <button
              onClick={logout}
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-md text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">Your Workflows</h2>
            <button
              onClick={createNewWorkflow}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md text-sm flex items-center"
            >
              + New Workflow
            </button>
          </div>

          {loading ? (
            <div className="text-center py-8">Loading workflows...</div>
          ) : workflows.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <p>
                No workflows yet. Create your first workflow to get started!
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {workflows.map((workflow) => (
                <div
                  key={workflow.id}
                  className="bg-gray-800 p-6 rounded-lg border border-gray-700 hover:border-gray-600 cursor-pointer"
                  onClick={() => setSelectedWorkflow(workflow.id)}
                >
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-semibold">{workflow.title}</h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        workflow.enabled
                          ? "bg-green-900 text-green-300"
                          : "bg-gray-700 text-gray-300"
                      }`}
                    >
                      {workflow.enabled ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm">
                    Created: {new Date(workflow.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
