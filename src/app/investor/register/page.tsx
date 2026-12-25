import { TransactionRegisterView } from "@/components/shared/transaction-register-view";

export default function InvestorRegisterPage() {
  return (
    <TransactionRegisterView
      expectedRole="INVESTOR"
      title="Transactions"
      backHref="/investor"
      showInvestor={false}
    />
  );
}
