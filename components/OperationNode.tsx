"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Operation } from "@/types";

interface OperationNodeProps {
  calculationId: string;
  parentValue: number;
  parentId: string | null;
  operations: Operation[];
  onOperationAdded: () => void;
}

const operationSymbols = {
  add: "+",
  subtract: "-",
  multiply: "×",
  divide: "÷",
};

export default function OperationNode({
  calculationId,
  parentValue,
  parentId,
  operations,
  onOperationAdded,
}: OperationNodeProps) {
  const [showForm, setShowForm] = useState(false);
  const [operationType, setOperationType] = useState<
    "add" | "subtract" | "multiply" | "divide"
  >("add");
  const [rightOperand, setRightOperand] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { token, isAuthenticated } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/operations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          calculationId,
          parentId,
          operationType,
          rightOperand: parseFloat(rightOperand),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create operation");
      }

      setShowForm(false);
      setRightOperand("");
      onOperationAdded();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  // Filter operations that are direct children of this node
  const childOperations = operations.filter((op) => op.parentId === parentId);

  return (
    <div className="ml-6 mt-4 relative">
      {childOperations.map((operation) => (
        <div key={operation.id} className="mb-4 relative">
          {/* Connecting line */}
          <div className="absolute -left-6 top-4 w-6 h-px bg-zinc-200"></div>

          <div className="bg-zinc-50 border border-zinc-100 px-3 py-2 rounded-lg inline-flex items-center gap-3 group hover:border-zinc-300 transition-colors">
            <div className="font-mono text-sm text-zinc-700">
              <span className="text-zinc-400 mr-1">{parentValue}</span>
              <span className="font-bold text-zinc-900 mx-1">
                {operationSymbols[operation.operationType]}
              </span>
              <span className="text-zinc-900">{operation.rightOperand}</span>
              <span className="text-zinc-400 mx-2">=</span>
              <span className="font-bold text-zinc-900">
                {operation.result}
              </span>
            </div>
            <div className="text-[10px] text-zinc-400 uppercase tracking-wider">
              {operation.user.username}
            </div>
          </div>

          <div className="border-l border-zinc-100 pl-4 ml-0">
            <OperationNode
              calculationId={calculationId}
              parentValue={operation.result}
              parentId={operation.id}
              operations={operations}
              onOperationAdded={onOperationAdded}
            />
          </div>
        </div>
      ))}

      {isAuthenticated && (
        <div className="mt-4 relative">
          {/* Connecting line for the button */}
          <div className="absolute -left-6 top-3 w-6 h-px bg-zinc-200 border-t border-dashed border-zinc-300"></div>

          {!showForm ? (
            <button
              onClick={() => setShowForm(true)}
              className="text-xs bg-white border border-zinc-200 text-zinc-600 px-3 py-1.5 rounded-md hover:bg-zinc-50 hover:text-zinc-900 hover:border-zinc-300 transition-all flex items-center gap-1"
            >
              <span className="text-zinc-400">+</span> Add operation
            </button>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white p-3 rounded-lg border border-zinc-200 shadow-sm inline-block"
            >
              <div className="flex gap-2 items-end">
                <div>
                  <label className="block text-[10px] font-medium text-zinc-500 mb-1 uppercase tracking-wider">
                    Op
                  </label>
                  <select
                    value={operationType}
                    onChange={(e) =>
                      setOperationType(
                        e.target.value as
                          | "add"
                          | "subtract"
                          | "multiply"
                          | "divide"
                      )
                    }
                    className="px-2 py-1.5 bg-zinc-50 border border-zinc-200 rounded-md text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent"
                  >
                    <option value="add">+</option>
                    <option value="subtract">-</option>
                    <option value="multiply">×</option>
                    <option value="divide">÷</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-zinc-500 mb-1 uppercase tracking-wider">
                    Val
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={rightOperand}
                    onChange={(e) => setRightOperand(e.target.value)}
                    required
                    className="px-2 py-1.5 bg-zinc-50 border border-zinc-200 rounded-md text-sm w-20 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent"
                    placeholder="0"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="bg-zinc-900 text-white px-3 py-1.5 rounded-md text-sm hover:bg-zinc-800 disabled:opacity-50 transition-colors"
                >
                  {loading ? "..." : "Add"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setError("");
                  }}
                  className="bg-transparent text-zinc-500 px-3 py-1.5 rounded-md text-sm hover:text-zinc-900 hover:bg-zinc-50 transition-colors"
                >
                  Cancel
                </button>
              </div>

              {error && (
                <div className="text-red-500 text-[10px] mt-2">{error}</div>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
}
