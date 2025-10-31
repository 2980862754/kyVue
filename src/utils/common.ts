export function deserializeIgnoreCase<T extends object>(
  json: Record<string, any>,
  target: new () => T
): T {
  const instance = new target();

  // 创建小写 key -> 原始值的映射
  const lowerKeyMap = new Map<string, any>();
  for (const [k, v] of Object.entries(json)) {
    lowerKeyMap.set(k.toLowerCase(), v);
  }

  // 遍历实例属性，按小写匹配赋值
  for (const key of Object.keys(instance) as Array<keyof T>) {
    const lowerKey = String(key).toLowerCase();
    if (lowerKeyMap.has(lowerKey)) {
      (instance as any)[key] = lowerKeyMap.get(lowerKey);
    }
  }

  return instance;
}

export function deserializeArrayIgnoreCase<T extends object>(
  arr: any[],
  target: new () => T
): T[] {
  return arr.map((item) => deserializeIgnoreCase(item, target));
}
