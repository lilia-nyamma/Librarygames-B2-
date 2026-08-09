export function ProgressBar({
  current,
  color = "lime",
}: {
  current: number;
  color?: string;
}) {
  return (
    <div className="progress" aria-label={`Progress: ${current} of 10`}>
      {Array.from({ length: 10 }, (_, i) => (
        <i
          key={i}
          className={
            i < current ? `done ${color}` : i === current ? `now ${color}` : ""
          }
        />
      ))}
    </div>
  );
}
