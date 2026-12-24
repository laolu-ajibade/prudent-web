import { TransactionRegisterView } from "@/components/shared/transaction-register-view";

export default function PrudentRegisterPage() {
  return (
    <TransactionRegisterView
      expectedRole="PRUDENT_ADMIN"
      title="Full Transaction Register"
      subtitle="All monitored transactions across investees and investors (50 per page)"
      backHref="/prudent"
    />
  );
}
