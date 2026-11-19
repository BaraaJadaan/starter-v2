/** `true` when A and B are the same union; otherwise a type that no value but `false` fits. */
export type SameUnion<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
