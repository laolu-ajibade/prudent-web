import { TransactionRegisterView } from "@/components/shared/transaction-register-view";

export default function PrudentRegisterPage() {
  return (
    <TransactionRegisterView
      expectedRole="PRUDENT_ADMIN"
      title="Transaction Register"
      subtitle="All monitored transactions across investees and investors"
      backHref="/prudent"
    />
  );
}
