import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'

type Draft<T> = readonly [T, Dispatch<SetStateAction<T>>]

/** Like useState, but a reload finds what was typed. It lives in this tab only, and closing the tab forgets it. */
export function useDraft(key: string, first: string, fits?: (v: string) => boolean): Draft<string>
export function useDraft(key: string, first: number, fits?: (v: number) => boolean): Draft<number>
export function useDraft<T extends string>(key: string, first: T, fits: (v: T) => boolean): Draft<T>
export function useDraft<T extends string | number>(key: string, first: T, fits: (v: T) => boolean = () => true): Draft<T> {
  const k = `elu:draft:${key}`
  const [v, set] = useState<T>(() => {
    try { const s = sessionStorage.getItem(k); const x: unknown = s === null ? first : JSON.parse(s); return typeof x === typeof first && fits(x as T) ? (x as T) : first } catch { return first }
  })
  useEffect(() => { try { if (v === first) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)) } catch { /* no storage here: typing still works, it just is not kept */ } }, [k, v, first])
  return [v, set]
}
