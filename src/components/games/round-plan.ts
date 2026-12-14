// Draw once per attempt, before any renderer starts.
export function randomIndex(length: number) {
  if (!Number.isSafeInteger(length) || length < 1 || length >= 2 ** 32) throw new RangeError("Empty or invalid pool")
  const limit = 2 ** 32 - (2 ** 32 % length)
  const sample = new Uint32Array(1)
  do crypto.getRandomValues(sample)
  while (sample[0] >= limit)
  return sample[0] % length
}

export function planAttempt<T>(pool: readonly T[], retries: number, retained?: T) {
  return {
    student: retained ?? pool[randomIndex(pool.length)],
    outcome: retries < 2 && randomIndex(4) === 0 ? "RETRY" as const : "SUCCESS" as const,
  }
}

export function planRace(count: number) {
  const order = Array.from({ length: count }, (_, index) => index)
  for (let i = count - 1; i > 0; i--) {
    const j = randomIndex(i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  const arrivals = Array<number>(count)
  const first = 16 + randomIndex(1501) / 1000
  order.forEach((id, rank) => { arrivals[id] = first + rank * Math.min(.85, 6 / Math.max(1, count - 1)) })
  return { order, arrivals }
}

// Obstacles control local motion. A moving corridor keeps each racer on schedule
// and narrows smoothly into its individual finish time over the home stretch.
export function pacedPosition(position: number, start: number, finish: number, time: number, arrival: number) {
  const progress = Math.min(1, Math.max(0, (time - 3) / (arrival - 3)))
  const center = start + (finish - start) * progress
  const slack = Math.min(220, (finish - center) * .64)
  return Math.max(center - slack, Math.min(center + slack, position))
}

export function drawOrder(count:number, quota:number) {
  const ids=Array.from({length:count},(_,i)=>i)
  for(let i=count-1;i>0;i--){
    const j=randomIndex(i+1)
    ;[ids[i],ids[j]]=[ids[j],ids[i]]
  }
  return ids.slice(0,quota)
}

export function ease(t:number) {
  const v=Math.min(1,Math.max(0,t))
  return v*v*(3-2*v)
}
export const mix=(a:number,b:number,t:number)=>a+(b-a)*ease(t)
