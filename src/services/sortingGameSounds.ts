// Short, synthesized cues for the recycling game. Unlock audio from a player gesture.
export class SortingGameSounds {
  private enabled = true;
  private context: AudioContext | null = null;
  private output: GainNode | null = null;
  private voices = new Set<OscillatorNode>();

  unlock() {
    if (!this.enabled || typeof window === 'undefined') return;
    try {
      if (!this.context) {
        const Audio = window.AudioContext ||
          (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Audio) return;
        this.context = new Audio();
        this.output = this.context.createGain();
        this.output.gain.value = 0.36;
        this.output.connect(this.context.destination);
      }
      if (this.context.state !== 'running') void this.context.resume().catch(() => {});
    } catch {
      // Device audio can be unavailable while the game is still playable.
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    const context = this.context;
    if (!context || !this.output) return;
    const now = context.currentTime;
    this.output.gain.setTargetAtTime(enabled ? 0.36 : 0, now, 0.004);
    if (!enabled) {
      for (const voice of this.voices) voice.stop(now + 0.012);
    }
  }

  launch() {
    this.note('sine', 420, 740, 0, 0.115, 0.19);
  }

  pop(streak: number) {
    this.note('sine', 325, 145, 0, 0.10, 0.36);
    const chime = [659, 784, 988, 1175];
    chime.slice(0, Math.max(1, streak)).forEach((hz, index) => {
      this.note('sine', hz, hz, 0.025 + 0.047 * index, 0.16, 0.17);
    });
  }

  pressure() {
    this.note('triangle', 294, 220, 0, 0.12, 0.22);
    this.note('triangle', 220, 147, 0.12, 0.18, 0.24);
  }

  dispose() {
    const context = this.context;
    this.output?.disconnect();
    this.voices.clear();
    this.context = null;
    this.output = null;
    if (context && context.state !== 'closed') void context.close().catch(() => {});
  }

  private note(type: OscillatorType, fromHz: number, toHz: number, delay: number, length: number, level: number) {
    const context = this.context;
    if (!this.enabled || !context || !this.output || context.state !== 'running') return;
    const start = context.currentTime + delay;
    const end = start + length;
    const voice = context.createOscillator();
    const envelope = context.createGain();
    voice.type = type;
    voice.frequency.setValueAtTime(fromHz, start);
    voice.frequency.exponentialRampToValueAtTime(toHz, end);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(level, start + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.0001, end);
    voice.connect(envelope);
    envelope.connect(this.output);
    this.voices.add(voice);
    voice.onended = () => {
      this.voices.delete(voice);
      voice.disconnect();
      envelope.disconnect();
    };
    voice.start(start);
    voice.stop(end);
  }
}
