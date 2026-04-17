export interface ExperimentStep {
  id: string;
  title: string;
  instruction: string;
  expectedComponents?: string[];
  expectedConnections?: { from: string; to: string }[];
  aiHints?: string[];
}

export interface Experiment {
  id: string;
  title: string;
  category: 'Basic Circuits' | 'Analog Electronics' | 'Digital Electronics';
  description: string;
  theory: string;
  steps: ExperimentStep[];
}

export const EXPERIMENTS: Record<string, Experiment> = {
  ohms_law: {
    id: 'ohms_law',
    title: "Ohm's Law Verification",
    category: 'Basic Circuits',
    description: 'Build a simple circuit to verify the relationship between voltage, current, and resistance.',
    theory: 'Ohm’s law states that the current through a conductor between two points is directly proportional to the voltage across the two points. V = I * R.',
    steps: [
      {
        id: 'step1',
        title: 'Provide Power',
        instruction: 'Drag a DC Power Supply onto the breadboard and connect its positive terminal to the top red power rail, and its negative to the blue.',
        aiHints: ['Make sure you place the DC Power Supply.', 'Ensure the color wires match VCC and GND.']
      },
      {
        id: 'step2',
        title: 'Add a Resistor',
        instruction: 'Place a 1kΩ Resistor bridging across the central gap in the breadboard (from row E to F).',
        expectedComponents: ['resistor'],
        aiHints: ['Resistors span the gap perfectly to create an isolated path.']
      },
      {
        id: 'step3',
        title: 'Complete the Circuit',
        instruction: 'Wire the Power rail to the top of the resistor, and wire the bottom of the resistor back to the Ground rail.',
        aiHints: ['You need two jumper wires. Use SHIFT+Click on the breadboard to draw wires.']
      }
    ]
  },
  rc_circuit: {
    id: 'rc_circuit',
    title: "RC Time Constant",
    category: 'Analog Electronics',
    description: 'Observe the charging and discharging phase of a capacitor through a resistor.',
    theory: 'The time constant (tau) of an RC circuit is equal to the product of the circuit resistance and the circuit capacitance. t = R * C.',
    steps: [
      {
        id: 'step1',
        title: 'Base Layout',
        instruction: 'Place a 10kΩ Resistor and a 100μF Electrolytic Capacitor in series on the board.'
      }
    ]
  }
};
