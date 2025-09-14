"use client";

import { useState, useEffect } from "react";
import { Node } from "@xyflow/react";
import { useAuth } from "@/app/context/AppContext";

interface NodeConfigProps {
  node: Node;
  onSave: (data: any) => void;
  onClose: () => void;
}

interface Credential {
  id: number;
  title: string;
  platform: string;
}

export default function NodeConfig({ node, onSave, onClose }: NodeConfigProps) {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [selectedCredential, setSelectedCredential] = useState<number | null>(
    node.data.credentialId || null,
  );
  const [showNewCredential, setShowNewCredential] = useState(false);
  const [newCredential, setNewCredential] = useState({
    title: "",
    data: {} as any,
  });
  const [nodeLabel, setNodeLabel] = useState(node.data.label || "");
  const { token } = useAuth();

  useEffect(() => {
    fetchCredentials();
  }, []);

  const fetchCredentials = async () => {
    try {
      const response = await fetch("http://localhost:3001/api/credential", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        setCredentials(
          data.filter((c: Credential) => c.platform === node.data.type),
        );
      }
    } catch (error) {
      console.error("Failed to fetch credentials:", error);
    }
  };

  const createCredential = async () => {
    try {
      const response = await fetch("http://localhost:3001/api/credential", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: newCredential.title,
          platform: node.data.type,
          data: newCredential.data,
        }),
      });

      if (response.ok) {
        const credential = await response.json();
        setCredentials([...credentials, credential]);
        setSelectedCredential(credential.id);
        setShowNewCredential(false);
        setNewCredential({ title: "", data: {} });
      }
    } catch (error) {
      console.error("Failed to create credential:", error);
    }
  };

  const handleSave = () => {
    onSave({
      label: nodeLabel,
      credentialId: selectedCredential,
    });
  };

  const renderCredentialForm = () => {
    if (node.data.type === "telegram") {
      return (
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Bot Token
            </label>
            <input
              type="text"
              placeholder="Enter Telegram bot token"
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              value={newCredential.data.botToken || ""}
              onChange={(e) =>
                setNewCredential({
                  ...newCredential,
                  data: { ...newCredential.data, botToken: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Chat ID
            </label>
            <input
              type="text"
              placeholder="Enter chat ID"
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              value={newCredential.data.chatId || ""}
              onChange={(e) =>
                setNewCredential({
                  ...newCredential,
                  data: { ...newCredential.data, chatId: e.target.value },
                })
              }
            />
          </div>
        </div>
      );
    }

    if (node.data.type === "gmail") {
      return (
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Email
            </label>
            <input
              type="email"
              placeholder="Enter Gmail address"
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              value={newCredential.data.email || ""}
              onChange={(e) =>
                setNewCredential({
                  ...newCredential,
                  data: { ...newCredential.data, email: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              App Password
            </label>
            <input
              type="password"
              placeholder="Enter Gmail app password"
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              value={newCredential.data.password || ""}
              onChange={(e) =>
                setNewCredential({
                  ...newCredential,
                  data: { ...newCredential.data, password: e.target.value },
                })
              }
            />
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-white">
            Configure {node.data.type === "telegram" ? "Telegram" : "Gmail"}{" "}
            Node
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            ✕
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Node Label
            </label>
            <input
              type="text"
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              value={nodeLabel}
              onChange={(e) => setNodeLabel(e.target.value)}
              placeholder="Enter node label"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Credential
            </label>
            {credentials.length > 0 && (
              <select
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white mb-2"
                value={selectedCredential || ""}
                onChange={(e) =>
                  setSelectedCredential(Number(e.target.value) || null)
                }
              >
                <option value="">Select a credential</option>
                {credentials.map((credential) => (
                  <option key={credential.id} value={credential.id}>
                    {credential.title}
                  </option>
                ))}
              </select>
            )}

            <button
              onClick={() => setShowNewCredential(true)}
              className="text-blue-400 hover:text-blue-300 text-sm"
            >
              + Create new credential
            </button>
          </div>

          {showNewCredential && (
            <div className="border-t border-gray-600 pt-4">
              <h4 className="text-md font-medium text-white mb-3">
                New Credential
              </h4>

              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Credential Name
                </label>
                <input
                  type="text"
                  placeholder="Enter credential name"
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                  value={newCredential.title}
                  onChange={(e) =>
                    setNewCredential({
                      ...newCredential,
                      title: e.target.value,
                    })
                  }
                />
              </div>

              {renderCredentialForm()}

              <div className="flex space-x-2 mt-4">
                <button
                  onClick={createCredential}
                  className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-md text-sm"
                  disabled={!newCredential.title}
                >
                  Create
                </button>
                <button
                  onClick={() => setShowNewCredential(false)}
                  className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-md text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-2 mt-6">
          <button
            onClick={onClose}
            className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-md text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md text-sm"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
