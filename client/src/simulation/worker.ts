export interface SimulationCommand {
  type: 'INIT' | 'START' | 'STOP' | 'UPDATE_COMPONENTS' | 'UPDATE_WIRES';
  payload?: any;
}

export interface SimulationResult {
  nodes: { [id: string]: number }; // Physical Node Id -> Computed Voltage
  currents: { [id: string]: number }; // Component ID -> Current
  errors: string[];
}

let isRunning = false;
let components: any[] = [];
let wires: any[] = [];
let intervalId: any = null;

// 1. Breadboard Intrinsic Netlist mapping (Converts raw x, y to logical breadboard node)
const getBreadboardNodeId = (x: number, y: number): string => {
  const tX = (x - 60) * 0.1;
  const tZ = (y - 100) * 0.1;
  const colIdx = Math.round((tX + 19.5) / 0.65);
  
  if (tZ >= 5.5) return 'PWR_BOT_RED';
  if (tZ <= -5.5) return 'PWR_TOP_BLUE';
  
  // Power rail auxiliary bounds loosely mapped
  if (tZ >= 4.5 && tZ < 5.5) return 'PWR_BOT_BLUE';
  if (tZ <= -4.5 && tZ > -5.5) return 'PWR_TOP_RED';
  
  if (tZ > 0) return `STRIP_BOT_${colIdx}`;
  return `STRIP_TOP_${colIdx}`;
};

// Simple Union-Find for node aliasing
class DisjointSet {
  parent: Record<string, string> = {};
  find(i: string): string {
    if (!this.parent[i]) this.parent[i] = i;
    if (this.parent[i] === i) return i;
    return this.parent[i] = this.find(this.parent[i]);
  }
  union(i: string, j: string) {
    const rootI = this.find(i);
    const rootJ = this.find(j);
    if (rootI !== rootJ) {
      this.parent[rootI] = rootJ;
    }
  }
}

// 2. Linear Equation Solver (Gaussian Elimination)
function solveGauss(A: number[][], b: number[]): number[] {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[maxRow][i])) maxRow = k;
    const tempRow = A[i]; A[i] = A[maxRow]; A[maxRow] = tempRow;
    const tempB = b[i]; b[i] = b[maxRow]; b[maxRow] = tempB;
    
    if (Math.abs(A[i][i]) < 1e-12) continue; // Singular

    for (let k = i + 1; k < n; k++) {
      const factor = A[k][i] / A[i][i];
      b[k] -= factor * b[i];
      for (let j = i; j < n; j++) A[k][j] -= factor * A[i][j];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = 0;
    for (let j = i + 1; j < n; j++) sum += A[i][j] * x[j];
    x[i] = A[i][i] === 0 ? 0 : (b[i] - sum) / A[i][i];
  }
  return x;
}

const performSimulationStep = () => {
  const result: SimulationResult = { nodes: {}, currents: {}, errors: [] };
  const dsu = new DisjointSet();
  
  // Connect via explicitly drawn Wires
  wires.forEach(w => {
    if(w.points && w.points.length >= 2) {
      const p1 = getBreadboardNodeId(w.points[0].x, w.points[0].y);
      const p2 = getBreadboardNodeId(w.points[1].x, w.points[1].y);
      dsu.union(p1, p2);
    }
  });

  // Extract component netlists
  interface Branch { type: string, n1: string, n2: string, value: number, id: string };
  const branches: Branch[] = [];
  
  // Note: All components drop on x,y as root.
  // We deduce n1 and n2 based on spanX/spanY params for interactive components!
  components.forEach(c => {
    // Dynamic Jumper Wire handling via span
    if (c.type === 'jumper_mm' || c.type === 'wire_mm') {
       const spanX = c.params?.spanX?.value ?? 4;
       const spanY = c.params?.spanY?.value ?? 0;
       
       const n1 = getBreadboardNodeId(c.x, c.y);
       // Add local pitch transforms
       const pitchFactor = 0.65 / 0.1; // 6.5 store units
       const n2 = getBreadboardNodeId(c.x + (spanX * pitchFactor), c.y + (spanY * pitchFactor));
       dsu.union(n1, n2);
    } 
    // Resistor handling
    else if (c.type === 'resistor') {
       const spanX = c.params?.spanX?.value ?? 4; // Native 3D resistor drops 4 holes span in defaults
       const spanY = c.params?.spanY?.value ?? 0;
       const n1 = dsu.find(getBreadboardNodeId(c.x, c.y));
       const n2 = dsu.find(getBreadboardNodeId(c.x + (spanX * 6.5), c.y + (spanY * 6.5)));
       
       let rVal = parseFloat(c.params?.resistance?.value);
       if (c.params?.resistance?.unit === 'kΩ') rVal *= 1000;
       if (c.params?.resistance?.unit === 'MΩ') rVal *= 1000000;
       if (n1 !== n2) branches.push({ type: 'R', n1, n2, value: rVal || 1000, id: c.id });
    }
    // DC Power source (assumes static orientation targeting GND/VCC strips respectively for simplicity, or localized span)
    // Battery targets 2 pins spanX = 2
    else if (c.type === 'battery_9v' || c.type === 'battery' || c.type === 'dc_power_supply') {
       const srcV = parseFloat(c.params?.voltage?.value || "9");
       const n1 = dsu.find(getBreadboardNodeId(c.x - (1 * 6.5), c.y)); // Negative Terminal
       const n2 = dsu.find(getBreadboardNodeId(c.x + (1 * 6.5), c.y)); // Positive Terminal
       
       if (n1 !== n2) branches.push({ type: 'V', n1, n2, value: srcV, id: c.id });
       
       // Note if DC supply spans, we fix n1 = 0 (GND reference conceptually)
       dsu.union(n1, 'GND'); 
    }
  });

  // Unique True Nodes
  const nodeMap = new Map<string, number>();
  let nCount = 0;
  // Pin GND reference
  nodeMap.set(dsu.find('GND'), 0);
  
  branches.forEach(b => {
    const root1 = dsu.find(b.n1);
    const root2 = dsu.find(b.n2);
    if (!nodeMap.has(root1)) { nCount++; nodeMap.set(root1, nCount); }
    if (!nodeMap.has(root2)) { nCount++; nodeMap.set(root2, nCount); }
  });

  const numNodes = nodeMap.size;
  const vSources = branches.filter(b => b.type === 'V');
  const numV = vSources.length;
  
  const dim = numNodes + numV - 1; // Exclude GND node 0
  const A = Array.from({length: dim}, () => new Array(dim).fill(0));
  const B = new Array(dim).fill(0);

  // MNA Construction
  branches.forEach(b => {
    const root1 = dsu.find(b.n1);
    const root2 = dsu.find(b.n2);
    const i = nodeMap.get(root1)! - 1;
    const j = nodeMap.get(root2)! - 1;
    
    if (b.type === 'R') {
      const g = 1.0 / b.value;
      if (i >= 0) A[i][i] += g;
      if (j >= 0) A[j][j] += g;
      if (i >= 0 && j >= 0) { A[i][j] -= g; A[j][i] -= g; }
    }
  });

  vSources.forEach((v, vIdx) => {
    const r1 = nodeMap.get(dsu.find(v.n1))! - 1; // Neg
    const r2 = nodeMap.get(dsu.find(v.n2))! - 1; // Pos
    const eqIdx = numNodes - 1 + vIdx;
    
    if (r2 >= 0) { A[r2][eqIdx] += 1; A[eqIdx][r2] += 1; }
    if (r1 >= 0) { A[r1][eqIdx] -= 1; A[eqIdx][r1] -= 1; }
    B[eqIdx] = v.value;
  });

  try {
    const X = solveGauss(A, B);
    
    // Inject back into physical nodes map so UI components can query
    // E.g. `result.nodes['STRIP_BOT_10'] = 9.0V`
    const reverseMap = Array.from(nodeMap.entries());
    dsu.parent; // To get all aliased nodes we would map through
    Object.keys(dsu.parent).forEach(physicalNode => {
      const root = dsu.find(physicalNode);
      const mnaIdx = nodeMap.get(root);
      if (mnaIdx !== undefined) {
         result.nodes[physicalNode] = mnaIdx === 0 ? 0 : X[mnaIdx - 1];
      }
    });
    
    // Default fallback raw root nodes
    reverseMap.forEach(([rootKey, mnaIdx]) => {
      result.nodes[rootKey] = mnaIdx === 0 ? 0 : X[mnaIdx - 1];
    });

  } catch (err: any) {
    result.errors.push("Simulation Divergence or Short Circuit Element!");
  }
  
  postMessage({ type: 'SIMULATION_TICK', payload: result });
};

self.addEventListener('message', (e: MessageEvent<SimulationCommand>) => {
  const { type, payload } = e.data;
  switch(type) {
    case 'START':
      isRunning = true;
      if (!intervalId) intervalId = setInterval(performSimulationStep, 50); // 20 FPS Realtime
      break;
    case 'STOP':
      isRunning = false;
      if (intervalId) clearInterval(intervalId);
      intervalId = null;
      break;
    case 'UPDATE_COMPONENTS':
      components = payload;
      if (isRunning) performSimulationStep();
      break;
    case 'UPDATE_WIRES':
      wires = payload;
      if (isRunning) performSimulationStep();
      break;
  }
});
