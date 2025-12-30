export const telemetry = {
    event(name, props = {}) {
        if (import.meta.env.DEV)
            console.info(`[telemetry] ${name}`, props);
    },
    error(name, props = {}) {
        if (import.meta.env.DEV)
            console.error(`[telemetry] ${name}`, props);
    }
};
