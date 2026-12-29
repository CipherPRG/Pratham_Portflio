/** How a reading travels through the SVNT collector. The order of the steps is real; the dots only show direction. */
const STEPS: [string, string][] = [
  ['Devices', 'Switches, cameras and servers from many brands'],
  ['Classifier', 'Works out what each device is'],
  ['Discovery', 'Finds which readings that brand offers'],
  ['Polling', 'Telegraf asks for them on a schedule'],
  ['Log', 'Values are put into one format and checked for faults'],
  ['Publish', 'Compact packets go out over MQTT'],
];

export default function Pipeline() {
  return (
    <figure className="pipeline">
      <ol>
        {STEPS.map(([name, what]) => (
          <li key={name}>
            <h3>{name}</h3>
            <p>{what}</p>
          </li>
        ))}
      </ol>
      <figcaption>The path of one reading, from the device to the message it is sent in.</figcaption>
    </figure>
  );
}
