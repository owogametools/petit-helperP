/// <reference lib="webworker" />
import {
  solveMultiRecipeFlowerLayout,
  solveOptimalFlowerLayout,
  type SolveLayoutParams,
  type SolveLayoutResult,
  type SolveMultiRecipeParams,
  type SolveMultiRecipeResult,
} from "./engine";

export type SolverRequest =
  | { id: number; type: "solve"; params: SolveLayoutParams }
  | { id: number; type: "solveMulti"; params: SolveMultiRecipeParams };

export type SolverResponse =
  | { id: number; type: "result"; result: SolveLayoutResult }
  | { id: number; type: "multi-result"; result: SolveMultiRecipeResult }
  | { id: number; type: "error"; message: string };

const worker = self as unknown as DedicatedWorkerGlobalScope;

worker.onmessage = (event: MessageEvent<SolverRequest>) => {
  const request = event.data;
  if (!request) return;
  try {
    if (request.type === "solve") {
      const response: SolverResponse = {
        id: request.id,
        type: "result",
        result: solveOptimalFlowerLayout(request.params),
      };
      worker.postMessage(response);
      return;
    }
    if (request.type === "solveMulti") {
      const response: SolverResponse = {
        id: request.id,
        type: "multi-result",
        result: solveMultiRecipeFlowerLayout(request.params),
      };
      worker.postMessage(response);
      return;
    }
  } catch (error) {
    const response: SolverResponse = {
      id: request.id,
      type: "error",
      message: error instanceof Error ? error.message : String(error),
    };
    worker.postMessage(response);
  }
};
