export default function Shelf({ gap }: { gap: string }) {
  return (
    <div className="st-shelf" aria-hidden="true">
      <i /><i /><i /><b>{gap}</b><i /><i /><i />
    </div>
  );
}
