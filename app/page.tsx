"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import AuthForm from "@/components/AuthForm";
import NewCalculationForm from "@/components/NewCalculationForm";
import CalculationTree from "@/components/CalculationTree";
import { Calculation } from "@/types";

export default function Home() {
  const { isAuthenticated, user, logout } = useAuth();
  const [calculations, setCalculations] = useState<Calculation[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCalculations = async () => {
    try {
      const response = await fetch("/api/calculations");
      const data = await response.json();
      setCalculations(data);
    } catch (error) {
      console.error("Error fetching calculations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalculations();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-xl font-semibold text-zinc-900 tracking-tight">
            Calculation Tree
          </h1>
          {isAuthenticated && user && (
            <div className="flex items-center gap-4">
              <span className="text-sm text-zinc-500">
                <span className="text-zinc-400 mr-1">User:</span>
                {user.username}
              </span>
              <button
                onClick={logout}
                className="text-sm text-zinc-600 hover:text-zinc-900 transition-colors font-medium"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {!isAuthenticated ? (
          <div className="flex justify-center items-start pt-12">
            <AuthForm />
          </div>
        ) : (
          <NewCalculationForm onCalculationAdded={fetchCalculations} />
        )}

        <div className="mt-12">
          <h2 className="text-lg font-semibold mb-6 text-zinc-900 flex items-center gap-2">
            Recent Calculations
            <span className="text-xs font-normal text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded-full">
              {calculations.length}
            </span>
          </h2>

          {loading ? (
            <div className="text-zinc-500 text-sm animate-pulse">
              Loading calculations...
            </div>
          ) : calculations.length === 0 ? (
            <div className="text-zinc-500 text-sm bg-white p-8 rounded-xl border border-zinc-200 text-center">
              No calculations yet.{" "}
              {isAuthenticated
                ? "Start one above!"
                : "Login to start a calculation."}
            </div>
          ) : (
            <div className="space-y-6">
              {calculations.map((calculation) => (
                <CalculationTree
                  key={calculation.id}
                  calculation={calculation}
                  onUpdate={fetchCalculations}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
