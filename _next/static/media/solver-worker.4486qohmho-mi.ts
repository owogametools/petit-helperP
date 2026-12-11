/// <reference lib="webworker" />
import { solveOptimalFlowerLayout, type SolveLayoutParams, type SolveLayoutResult } from "./engine";

export type SolverRequest = { id: number; type: "solve"; params: SolveLayoutParams };

export type SolverResponse =
  | { id: number; type: "result"; result: SolveLayoutResult }
  | { id: number; type: "error"; message: string };

const worker = self as unknown as DedicatedWorkerGlobalScope;

worker.onmessage = (event: MessageEvent<SolverRequest>) => {
  const request = event.data;
  if (!request || request.type !== "solve") return;
  try {
    const result = solveOptimalFlowerLayout(request.params);
    const response: SolverResponse = { id: request.id, type: "result", result };
    worker.postMessage(response);
  } catch (error) {
    const response: SolverResponse = {
      id: request.id,
      type: "error",
      message: error instanceof Error ? error.message : String(error),
    };
    worker.postMessage(response);
  }
};
