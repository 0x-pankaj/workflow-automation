"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  MessageSquare,
  Mail,
  Key,
  Trash2,
  Eye,
  EyeOff,
  Edit3,
} from "lucide-react";
import Link from "next/link";

interface Credential {
  id: number;
  title: string;
  platform: string;
  data: any;
  createdAt: string;
}

const CredentialsPage: React.FC = () => {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState("");
  const [showPassword, setShowPassword] = useState<{ [key: string]: boolean }>(
    {},
  );

  const userId = 1; // In real app, get from auth context

  useEffect(() => {
    loadCredentials();
  }, []);

  const loadCredentials = async () => {
    try {
      const response = await fetch(
        `http://localhost:3001/api/credential?userId=${userId}`,
      );
      const data = await response.json();
      setCredentials(data);
    } catch (error) {
      console.error("Failed to load credentials:", error);
    }
  };

  const createCredential = async (credData: any) => {
    try {
      await fetch("http://localhost:3001/api/credential", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: credData.title,
          platform: selectedPlatform,
          data: credData,
          userId,
        }),
      });
      loadCredentials();
      setShowCreateModal(false);
      setSelectedPlatform("");
    } catch (error) {
      alert("Failed to create credential");
    }
  };

  const deleteCredential = async (id: number) => {
    if (!confirm("Are you sure you want to delete this credential?")) return;

    try {
      await fetch(`http://localhost:3001/api/credential/${id}`, {
        method: "DELETE",
      });
      loadCredentials();
    } catch (error) {
      alert("Failed to delete credential");
    }
  };

  const togglePasswordVisibility = (credentialId: string, field: string) => {
    setShowPassword((prev) => ({
      ...prev,
      [`${credentialId}-${field}`]: !prev[`${credentialId}-${field}`],
    }));
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case "telegram":
        return <MessageSquare className="w-5 h-5 text-blue-600" />;
      case "gmail":
        return <Mail className="w-5 h-5 text-red-600" />;
      default:
        return <Key className="w-5 h-5 text-gray-600" />;
    }
  };

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case "telegram":
        return "bg-blue-50 border-blue-200";
      case "gmail":
        return "bg-red-50 border-red-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex justify-between items-center">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <Link
                  href="/"
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  Workflows
                </Link>
                <span className="text-gray-300">/</span>
                <span className="text-sm font-medium text-gray-900">
                  Credentials
                </span>
              </div>
              <h1 className="text-2xl font-semibold text-gray-900">
                Credentials
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Manage your app credentials and API keys
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              <span>Add Credential</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {credentials.length === 0 ? (
          <div className="text-center py-16">
            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
              <Key className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No credentials yet
            </h3>
            <p className="text-gray-500 mb-6 max-w-sm mx-auto">
              Add credentials to connect your workflows with external services
              like Telegram, Gmail, and more.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg inline-flex items-center space-x-2 text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              <span>Add your first credential</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {credentials.map((credential) => (
              <div
                key={credential.id}
                className={`bg-white border rounded-lg p-4 ${getPlatformColor(credential.platform)}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border">
                      {getPlatformIcon(credential.platform)}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">
                        {credential.title}
                      </h3>
                      <p className="text-sm text-gray-500 capitalize">
                        {credential.platform}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => deleteCredential(credential.id)}
                      className="p-1 text-gray-400 hover:text-red-600 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {Object.entries(credential.data).map(([key, value]) => {
                    if (key === "title") return null;
                    const isPassword =
                      key.toLowerCase().includes("password") ||
                      key.toLowerCase().includes("token") ||
                      key.toLowerCase().includes("key");
                    const showValue = showPassword[`${credential.id}-${key}`];

                    return (
                      <div key={key} className="text-sm">
                        <div className="text-gray-600 capitalize mb-1">
                          {key.replace("_", " ")}
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="flex-1 font-mono text-gray-800 bg-white px-2 py-1 rounded border text-xs">
                            {isPassword && !showValue
                              ? "••••••••••••"
                              : String(value).substring(0, 30) +
                                (String(value).length > 30 ? "..." : "")}
                          </div>
                          {isPassword && (
                            <button
                              onClick={() =>
                                togglePasswordVisibility(
                                  credential.id.toString(),
                                  key,
                                )
                              }
                              className="p-1 text-gray-400 hover:text-gray-600"
                            >
                              {showValue ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 pt-3 border-t border-gray-200 text-xs text-gray-500">
                  Created {new Date(credential.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Credential Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Add New Credential
              </h2>

              {!selectedPlatform ? (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600 mb-4">
                    Choose the platform you want to connect:
                  </p>
                  <button
                    onClick={() => setSelectedPlatform("telegram")}
                    className="w-full flex items-center p-4 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300"
                  >
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                      <MessageSquare className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="text-left">
                      <div className="font-medium">Telegram Bot</div>
                      <div className="text-sm text-gray-500">
                        Connect your Telegram bot
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => setSelectedPlatform("gmail")}
                    className="w-full flex items-center p-4 border border-gray-200 rounded-lg hover:bg-red-50 hover:border-red-300"
                  >
                    <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center mr-3">
                      <Mail className="w-5 h-5 text-red-600" />
                    </div>
                    <div className="text-left">
                      <div className="font-medium">Gmail</div>
                      <div className="text-sm text-gray-500">
                        Connect your Gmail account
                      </div>
                    </div>
                  </button>
                </div>
              ) : (
                <CredentialForm
                  platform={selectedPlatform}
                  onSubmit={createCredential}
                  onCancel={() => setSelectedPlatform("")}
                />
              )}

              {!selectedPlatform && (
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const CredentialForm: React.FC<{
  platform: string;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}> = ({ platform, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<any>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      title: formData.title || `${platform} credential`,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Credential Name
        </label>
        <input
          type="text"
          value={formData.title || ""}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder={`My ${platform} credential`}
          required
        />
      </div>

      {platform === "telegram" && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Bot Token
          </label>
          <input
            type="text"
            value={formData.bot_token || ""}
            onChange={(e) =>
              setFormData({ ...formData, bot_token: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
            placeholder="123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Get your bot token from @BotFather on Telegram
          </p>
        </div>
      )}

      {platform === "gmail" && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={formData.email || ""}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="your-email@gmail.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              App Password
            </label>
            <input
              type="password"
              value={formData.app_password || ""}
              onChange={(e) =>
                setFormData({ ...formData, app_password: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
              placeholder="16-character app password"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Generate an app password in your Google Account settings
            </p>
          </div>
        </>
      )}

      <div className="flex justify-end space-x-3 pt-4 border-t">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Back
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700"
        >
          Save Credential
        </button>
      </div>
    </form>
  );
};

export default CredentialsPage;
