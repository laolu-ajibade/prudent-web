import { TransactionRegisterView } from "@/components/shared/transaction-register-view";

export default function PrudentRegisterPage() {
  return (
    <TransactionRegisterView
      expectedRole="PRUDENT_ADMIN"
      title="Transactions"
      backHref="/prudent"
    />
  );
}
