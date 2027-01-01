// CP2 input, controls, depth and packed screen coordinates for one frame.
export function selectProjection(frame) {
  const {points,errors}=frame.data ?? frame
  if (errors) throw Error('Probe errors in capture')
  if (!Array.isArray(points) || points.some(r=>r.length!==17 || !r.every(Number.isInteger)))
    throw Error('Expected 17 integers per projection')
  return {type:'projection',rows:points}
}
