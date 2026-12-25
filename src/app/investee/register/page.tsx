import { TransactionRegisterView } from "@/components/shared/transaction-register-view";

export default function InvesteeRegisterPage() {
  return (
    <TransactionRegisterView
      expectedRole="INVESTEE"
      title="Transactions"
      backHref="/investee"
      showInvestee={false}
    />
  );
}
