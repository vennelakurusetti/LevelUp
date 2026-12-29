import { useCodingStore, useLearningStore, usePomodoroStore, useTaskStore } from "./store";

export function readProfile(initial = false) {
  const get = initial ? "getInitialState" : "getState";
  const { settings, sessions } = usePomodoroStore[get]();
  const { tasks } = useTaskStore[get]();
  const { platforms, logs } = useCodingStore[get]();
  const { skills, readingLogs } = useLearningStore[get]();
  return { settings, sessions, tasks, platforms, logs, skills, readingLogs };
}

export type Profile = ReturnType<typeof readProfile>;

export function restoreProfile(profile: Profile) {
  const { settings, sessions, tasks, platforms, logs, skills, readingLogs } = profile;
  usePomodoroStore.setState({ settings, sessions });
  useTaskStore.setState({ tasks });
  useCodingStore.setState({ platforms, logs });
  useLearningStore.setState({ skills, readingLogs });
}

export function watchProfile(save: () => void) {
  const unsubscribe = [
    usePomodoroStore.subscribe(save),
    useTaskStore.subscribe(save),
    useCodingStore.subscribe(save),
    useLearningStore.subscribe(save),
  ];
  return () => unsubscribe.forEach(stop => stop());
}
