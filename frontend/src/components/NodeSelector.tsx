"use client";

import { useEffect, useRef } from "react";

interface NodeSelectorProps {
  position: { x: number; y: number };
  onSelect: (nodeType: string) => void;
  onClose: () => void;
}

const availableNodes = [
  {
    type: "telegram",
    name: "Telegram",
    icon: "📱",
    description: "Send messages via Telegram bot",
  },
  {
    type: "gmail",
    name: "Gmail",
    icon: "📧",
    description: "Send emails via Gmail",
  },
];

export default function NodeSelector({
  position,
  onSelect,
  onClose,
}: NodeSelectorProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute z-50 bg-gray-800 border border-gray-600 rounded-lg shadow-lg p-2 min-w-64"
      style={{
        left: position.x,
        top: position.y,
        transform: "translate(-50%, -10px)",
      }}
    >
      <div className="text-sm font-semibold text-gray-300 mb-2 px-2">
        Add Node
      </div>
      <div className="space-y-1">
        {availableNodes.map((node) => (
          <button
            key={node.type}
            onClick={() => onSelect(node.type)}
            className="w-full text-left p-3 hover:bg-gray-700 rounded-md transition-colors flex items-center space-x-3"
          >
            <span className="text-2xl">{node.icon}</span>
            <div>
              <div className="text-white font-medium">{node.name}</div>
              <div className="text-gray-400 text-xs">{node.description}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
