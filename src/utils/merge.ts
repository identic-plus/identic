type Object = {
  [key: string]: any;
};

export default function merge(a: Object, b: Object): Object {
  for (const key in b) {
    a[key] = b[key];
  }

  return a;
}
