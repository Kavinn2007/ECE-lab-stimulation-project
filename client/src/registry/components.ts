// Component Registry Definitions

export interface ComponentProperty {
  value: string | number;
  unit: string;
}

export interface ComponentDefinition {
  id: string; 
  name: string;
  category: string;
  pins: number;
  properties: Record<string, ComponentProperty>;
  model: string;
  description?: string;
  symbolMode?: string;
}

export const COMPONENT_CATEGORIES = [
  { id: 'wiring', name: 'Wiring & Connections', icon: 'Link' },
  { id: 'power', name: 'Power & Sources', icon: 'Zap' },
  { id: 'passive', name: 'Passive Components', icon: 'AlignJustify' },
  { id: 'semiconductor', name: 'Semiconductor Devices', icon: 'Cpu' },
  { id: 'ics', name: 'Integrated Circuits (ICs)', icon: 'Maximize' },
  { id: 'boards', name: 'Development Boards', icon: 'Server' },
  { id: 'electromechanical', name: 'Electromechanical', icon: 'Settings' },
  { id: 'display', name: 'Display & Output', icon: 'Monitor' },
  { id: 'switches', name: 'Switches & Controls', icon: 'ToggleLeft' },
  { id: 'sensors', name: 'Sensors', icon: 'Rss' },
  { id: 'measurement', name: 'Measurement', icon: 'Activity' },
  { id: 'prototyping', name: 'Prototyping Tools', icon: 'Layout' }
];

export const COMPONENT_REGISTRY: Record<string, ComponentDefinition> = {
  // 1. Wiring
  jumper_mm: { id: "jumper_mm", name: "M-M Jumper", category: "wiring", pins: 2, properties: { length: { value: "10", unit: "cm" } }, model: "wire", description: "Male to Male jumper wire" },
  
  // 2. Power
  dc_source: { id: "dc_source", name: "DC Power Supply", category: "power", pins: 2, properties: { voltage: { value: "9", unit: "V" } }, model: "dc_voltage_source", description: "Provides constant variable DC Voltage" },
  battery_9v: { id: "battery_9v", name: "9V Battery", category: "power", pins: 2, properties: { voltage: { value: "9", unit: "V" } }, model: "battery_model", description: "Standard 9V Battery" },
  
  // 3. Passive
  resistor: { id: "resistor", name: "Resistor", category: "passive", pins: 2, properties: { resistance: { value: "1", unit: "kΩ" } }, model: "resistor_model", description: "Limits current flow" },
  capacitor_ceramic: { id: "capacitor_ceramic", name: "Ceramic Capacitor", category: "passive", pins: 2, properties: { capacitance: { value: "100", unit: "nF" } }, model: "capacitor_model", description: "Stores electric charge" },
  inductor: { id: "inductor", name: "Inductor", category: "passive", pins: 2, properties: { inductance: { value: "10", unit: "mH" } }, model: "inductor_model", description: "Stores energy in magnetic field" },
  
  // 4. Semiconductors
  diode_rectifier: { id: "diode_rectifier", name: "Rectifier Diode", category: "semiconductor", pins: 2, properties: { forward_voltage: { value: "0.7", unit: "V" } }, model: "diode_model", description: "Allows current in one direction" },
  transistor_npn: { id: "transistor_npn", name: "NPN Transistor", category: "semiconductor", pins: 3, properties: { hfe: { value: "100", unit: "" } }, model: "npn_bjt_model", description: "Amplifies or switches signals" },
  led_red: { id: "led_red", name: "Red LED", category: "semiconductor", pins: 2, properties: { forward_voltage: { value: "2.0", unit: "V" } }, model: "led_model", description: "Emits red light when forward biased" },

  // 5. ICs
  and_gate: { id: "and_gate", name: "AND Gate (7408)", category: "ics", pins: 14, properties: { vcc: { value: "5", unit: "V" } }, model: "ic_7408", description: "Outputs HIGH only if all inputs are HIGH" },
  timer_555: { id: "timer_555", name: "555 Timer", category: "ics", pins: 8, properties: { vcc: { value: "5", unit: "V" } }, model: "ic_555", description: "Generates pulses and time delays" },
  opamp_741: { id: "opamp_741", name: "Op-Amp (741)", category: "ics", pins: 8, properties: { gain: { value: "100", unit: "dB" } }, model: "ic_741", description: "High gain voltage amplifier" },

  // 6. Boards
  arduino_uno: { id: "arduino_uno", name: "Arduino Uno", category: "boards", pins: 32, properties: { clock: { value: "16", unit: "MHz" } }, model: "mcu_arduino", description: "ATmega328P based microcontroller board" },

  // 7. Electromechanical
  dc_motor: { id: "dc_motor", name: "DC Motor", category: "electromechanical", pins: 2, properties: { speed: { value: "1000", unit: "RPM" } }, model: "motor_dc_model", description: "Converts electrical energy to mechanical" },
  relay_spdt: { id: "relay_spdt", name: "SPDT Relay", category: "electromechanical", pins: 5, properties: { coil_voltage: { value: "5", unit: "V" } }, model: "relay_spdt_model", description: "Electromagnetic switch" },

  // 8. Displays
  seven_segment: { id: "seven_segment", name: "7-Segment Display", category: "display", pins: 10, properties: { common: { value: "cathode", unit: "" } }, model: "display_7seg", description: "Displays decimal numerals" },
  lcd_16x2: { id: "lcd_16x2", name: "16x2 LCD", category: "display", pins: 16, properties: { interface: { value: "parallel", unit: "" } }, model: "display_lcd16x2", description: "Alphanumeric display" },

  // 9. Switches
  push_button: { id: "push_button", name: "Push Button", category: "switches", pins: 2, properties: { state: { value: "open", unit: "" } }, model: "switch_push", description: "Momentary connection switch" },
  toggle_switch: { id: "toggle_switch", name: "Toggle Switch", category: "switches", pins: 3, properties: { state: { value: "open", unit: "" } }, model: "switch_toggle", description: "Maintained connection switch" },

  // 10. Sensors
  temp_lm35: { id: "temp_lm35", name: "LM35 (Temp)", category: "sensors", pins: 3, properties: { sensitivity: { value: "10", unit: "mV/C" } }, model: "sensor_lm35", description: "Precision centigrade temperature sensor" },
  ldr: { id: "ldr", name: "LDR", category: "sensors", pins: 2, properties: { resistance_dark: { value: "1", unit: "MΩ" } }, model: "sensor_ldr", description: "Light dependent resistor" },

  // 11. Measurement
  multimeter: { id: "multimeter", name: "Multimeter", category: "measurement", pins: 2, properties: { mode: { value: "V", unit: "" } }, model: "instrument_dmm", description: "Measures voltage, current, resistance" },
  oscilloscope: { id: "oscilloscope", name: "Oscilloscope", category: "measurement", pins: 4, properties: { channels: { value: "2", unit: "" } }, model: "instrument_oscope", description: "Visualizes waveforms" }
};
