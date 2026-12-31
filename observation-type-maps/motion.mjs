// OA-004 recorded sparse camera-space XYZ, unlike the later full GTE rows.
export function selectMotion(idle,right18,right54) {
  const samples=[idle,right18,right54].map(frame=>{
    if (frame.errors || !Array.isArray(frame.points) ||
        frame.points.some(p=>p.length!==3 || !p.every(Number.isFinite))) throw Error('Invalid motion sample')
    return frame.points
  })
  return {type:'motion',samples}
}
