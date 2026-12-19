// Use a consistent area unit and the same FSI counting basis throughout.
export function compareFSI({plot, deductions = 0, targetFSI, floorAreas}) {
  if (![plot, deductions, targetFSI].every(Number.isFinite) ||
      plot <= 0 || deductions < 0 || deductions >= plot || targetFSI < 0)
    throw new RangeError('Check plot area, deductions and target FSI')
  if (!Array.isArray(floorAreas) || !floorAreas.length)
    throw new TypeError('Provide one counted area per floor')
  let proposed = 0
  for (const area of floorAreas) {
    if (!Number.isFinite(area) || area < 0) throw new RangeError('Invalid floor area')
    proposed += area
  }
  const net = plot - deductions
  const target = net * targetFSI
  const proposedFSI = proposed / net
  if (![target, proposed, proposedFSI].every(Number.isFinite))
    throw new RangeError('Calculation exceeds numeric range')
  return {net, target, proposed, proposedFSI, balance: target - proposed}
}
