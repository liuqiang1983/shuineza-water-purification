export function DeviceCard({ device }: { device: { id: string; name: string; status: string; lastService?: string } }) {
  return <div className="bg-white rounded-xl p-4 shadow-sm border">{device.name} - {device.status}</div>;
}
