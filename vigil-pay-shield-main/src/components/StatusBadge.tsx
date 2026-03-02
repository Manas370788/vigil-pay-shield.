interface StatusBadgeProps {
  status: "legitimate" | "suspicious" | "fraudulent";
}

const styles = {
  legitimate: "bg-success/15 text-success border-success/30",
  suspicious: "bg-warning/15 text-warning border-warning/30",
  fraudulent: "bg-destructive/15 text-destructive border-destructive/30",
};

const labels = {
  legitimate: "Legitimate",
  suspicious: "Suspicious",
  fraudulent: "Fraudulent",
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
