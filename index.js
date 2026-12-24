(function (exports, metro, patcher) {
  "use strict";
  const HIDE = [
    "236985522130518016",
    "702420074723803177",
  ];
  const BLOCKED = 2;
  const store = metro.findByStoreName("RelationshipStore");
  const unpatches = [];

  const hiddenBlocked = () =>
    HIDE.filter((id) => store.isBlocked(id)).length;

  function clean(name, res) {
    if (res instanceof Map) {
      const c = new Map(res);
      HIDE.forEach((id) => c.delete(id));
      return c;
    }
    if (Array.isArray(res) && res.every((x) => typeof x === "string"))
      return res.filter((id) => !HIDE.includes(id));
    if (/count/i.test(name) && res && typeof res[BLOCKED] === "number")
      return { ...res, [BLOCKED]: Math.max(0, res[BLOCKED] - hiddenBlocked()) };
    return res;
  }

  exports.onLoad = () => {
    const proto = Object.getPrototypeOf(store);
    const names = new Set([
      ...Object.getOwnPropertyNames(proto),
      ...Object.keys(store),
    ]);
    names.forEach((name) => {
      if (!name.startsWith("get") || typeof store[name] !== "function") return;
      unpatches.push(
        patcher.after(name, store, (_args, res) => clean(name, res))
      );
    });
  };
  exports.onUnload = () => unpatches.forEach((u) => u());
  return exports;
})({}, vendetta.metro, vendetta.patcher);
