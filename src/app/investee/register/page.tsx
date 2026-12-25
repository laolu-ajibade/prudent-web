import { TransactionRegisterView } from "@/components/shared/transaction-register-view";

export default function InvesteeRegisterPage() {
  return (
    <TransactionRegisterView
      expectedRole="INVESTEE"
      title="Business Transaction Register"
      subtitle="Complete register of transactions belonging to your business"
      backHref="/investee"
      showInvestee={false}
    />
  );
}
