import { TransactionRegisterView } from "@/components/shared/transaction-register-view";

export default function InvestorRegisterPage() {
  return (
    <TransactionRegisterView
      expectedRole="INVESTOR"
      title="Investor Transaction Register"
      subtitle="Complete register of your financed transactions"
      backHref="/investor"
      showInvestor={false}
    />
  );
}
