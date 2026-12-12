import { markDepartmentsForRestore } from "./restoreDepartment";

export async function reloadWithCacheClear(): Promise<void> {
  markDepartmentsForRestore();
  await Promise.allSettled([
    "caches" in window ? caches.keys().then((keys) => Promise.all(keys.map((key) => caches.delete(key)))) : undefined,
    fetch(window.location.href, { cache: "reload" }),
  ]);
  window.location.reload();
}
