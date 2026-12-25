import { TransactionRegisterView } from "@/components/shared/transaction-register-view";

export default function InvesteeRegisterPage() {
  return (
    <TransactionRegisterView
      expectedRole="INVESTEE"
      title="Transactions"
      showInvestee={false}
    />
  );
}
