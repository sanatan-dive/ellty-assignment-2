"use client";

import { Calculation } from "@/types";
import OperationNode from "./OperationNode";

interface CalculationTreeProps {
  calculation: Calculation;
  onUpdate: () => void;
}

export default function CalculationTree({
  calculation,
  onUpdate,
}: CalculationTreeProps) {
  return (
    <div className="bg-white p-6 rounded-xl border border-zinc-200">
      <div className="mb-4">
        <div className="bg-zinc-50 border border-zinc-100 px-4 py-3 rounded-lg inline-flex items-center gap-3">
          <div className="font-mono text-lg font-semibold text-zinc-900">
            {calculation.startNumber}
          </div>
          <div className="h-4 w-px bg-zinc-200"></div>
          <div className="text-xs text-zinc-500">
            Started by{" "}
            <span className="font-medium text-zinc-700">
              {calculation.user.username}
            </span>
          </div>
        </div>
      </div>

      <div className="pl-4 border-l border-zinc-100">
        <OperationNode
          calculationId={calculation.id}
          parentValue={calculation.startNumber}
          parentId={null}
          operations={calculation.operations}
          onOperationAdded={onUpdate}
        />
      </div>
    </div>
  );
}
