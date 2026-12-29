/** How a reading travels through the SVNT collector. The order of the steps is real; the dot only shows direction. */
const STEPS: [string, string][] = [
  ['Devices', 'Switches, cameras and servers from 16 brands'],
  ['Classifier', 'Works out what each device is'],
  ['Discovery', 'Finds which readings that brand offers'],
  ['Polling', 'Telegraf asks for them on a schedule'],
  ['Log', 'Values are put into one format and checked for faults'],
  ['Publish', 'Compact packets go out over MQTT'],
];

export default function Pipeline() {
  return (
    <ol className="pipeline">
      {STEPS.map(([name, what]) => (
        <li key={name}><b>{name}</b><span>{what}</span></li>
      ))}
    </ol>
  );
}
