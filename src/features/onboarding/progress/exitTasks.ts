type ExitTask = () => Promise<void>

const tasks = new Set<ExitTask>()

/** Registers work that must finish before the guest leaves onboarding (e.g. an unsaved draft). */
export function onBeforeExit(task: ExitTask): () => void {
  tasks.add(task)
  return () => {
    tasks.delete(task)
  }
}

/** Runs every registered task; a failure never blocks leaving. */
export async function runExitTasks(): Promise<void> {
  await Promise.allSettled([...tasks].map((task) => task()))
}
