// A static placeholder: no brain, no sidecars, no capture, no network yet
// (later roadmap steps). The mode is fixed to Dry-run, the default for every
// install and every session.
const MODE = "Dry-run";

export default function App() {
  return (
    <main>
      <h1>Freefall</h1>
      <p className="mode">
        Mode: <strong>{MODE}</strong>
      </p>
      <p>Dry-run: Freefall plans each step and shows what it would do. It clicks and types nothing.</p>
      <p className="note">
        This is an early preview for Windows and Linux. It is not connected to anything yet: it does not see your
        screen, does not use your microphone, and sends nothing off this computer.
      </p>
    </main>
  );
}
