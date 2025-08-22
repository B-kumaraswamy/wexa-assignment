// // src/utils/als.ts
// import { AsyncLocalStorage } from "async_hooks";

// const als = new AsyncLocalStorage<Map<string, any>>();

// export function withTrace<T>(fn: () => T, traceId: string) {
//   const store = new Map<string, any>();
//   store.set("traceId", traceId);
//   return als.run(store, fn);
// }

// export function getTraceId(): string | undefined {
//   return als.getStore()?.get("traceId");
// }

// export function setTraceId(id: string) {
//   als.getStore()?.set("traceId", id);
// }
