// Minimal hook adapter for storage tests. Effects run after render and listeners are disposed.
let rendering;
const mounts = [];

function useState(initial) {
  const mount = rendering;
  const i = mount.cursor++;
  if (!(i in mount.state)) mount.state[i] = initial;
  return [mount.state[i], (next) => {
    mount.state[i] = typeof next === "function" ? next(mount.state[i]) : next;
    mount.dirty = true;
  }];
}

function useEffect(effect, dependencies) {
  const mount = rendering;
  const i = mount.cursor++;
  const previous = mount.effects[i];
  if (previous && dependencies.every((value, index) => Object.is(value, previous.dependencies[index]))) return;
  mount.pending.push(() => {
    previous?.cleanup?.();
    mount.effects[i] = { dependencies, cleanup: effect() };
  });
}

function mountHook(hook) {
  const mount = { state: [], effects: [] };
  mounts.push(mount);
  return {
    current() {
      let result;
      for (let attempt = 0; attempt < 10; attempt++) {
        Object.assign(mount, { cursor: 0, dirty: false, pending: [] });
        rendering = mount;
        try {
          result = hook();
        } finally {
          rendering = undefined;
        }
        for (const effect of mount.pending) effect();
        if (!mount.dirty) return result;
      }
      throw new Error("Storage hook failed to stabilize");
    }
  };
}

function unmountHooks() {
  for (const mount of mounts.splice(0)) {
    mount.effects.forEach(({ cleanup }) => cleanup?.());
  }
}

module.exports = { useState, useEffect, mountHook, unmountHooks };
