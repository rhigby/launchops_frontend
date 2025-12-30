type Props = Record<string, unknown>;

export const telemetry = {
  event(name: string, props: Props = {}) {
    if (import.meta.env.DEV) console.info(`[telemetry] ${name}`, props);
  },
  error(name: string, props: Props = {}) {
    if (import.meta.env.DEV) console.error(`[telemetry] ${name}`, props);
  }
};
