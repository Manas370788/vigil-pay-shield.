interface RiskMeterProps {
  score: number;
  size?: "sm" | "lg";
}

export default function RiskMeter({ score, size = "sm" }: RiskMeterProps) {
  const color = score >= 70 ? "bg-destructive" : score >= 40 ? "bg-warning" : "bg-success";
  const width = size === "lg" ? "h-3" : "h-2";

  return (
    <div className="w-full">
      <div className={`w-full ${width} bg-secondary rounded-full overflow-hidden`}>
        <div
          className={`${color} ${width} rounded-full transition-all duration-700 ease-out`}
          style={{ width: `${score}%` }}
        />
      </div>
      {size === "lg" && (
        <div className="flex justify-between mt-1">
          <span className="text-xs text-muted-foreground">0</span>
          <span className="text-xs font-mono font-semibold text-foreground">{score}</span>
          <span className="text-xs text-muted-foreground">100</span>
        </div>
      )}
    </div>
  );
}
