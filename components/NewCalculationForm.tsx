"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface NewCalculationFormProps {
  onCalculationAdded: () => void;
}

export default function NewCalculationForm({
  onCalculationAdded,
}: NewCalculationFormProps) {
  const [startNumber, setStartNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { token } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/calculations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          startNumber: parseFloat(startNumber),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create calculation");
      }

      setStartNumber("");
      onCalculationAdded();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-zinc-200 mb-8">
      <h2 className="text-sm font-semibold mb-4 text-zinc-900 uppercase tracking-wider">
        Start New Calculation
      </h2>

      <form onSubmit={handleSubmit} className="flex gap-3 items-end">
        <div className="flex-1">
          <label
            htmlFor="startNumber"
            className="block text-xs font-medium text-zinc-500 mb-1.5"
          >
            Starting Number
          </label>
          <input
            id="startNumber"
            type="number"
            step="any"
            value={startNumber}
            onChange={(e) => setStartNumber(e.target.value)}
            required
            className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent text-zinc-900 transition-all text-sm"
            placeholder="Enter a number..."
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-zinc-900 text-white px-6 py-2 rounded-lg hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm font-medium h-[38px]"
        >
          {loading ? "Creating..." : "Start"}
        </button>
      </form>

      {error && <div className="text-red-500 text-xs mt-2">{error}</div>}
    </div>
  );
}
