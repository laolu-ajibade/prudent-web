import { TransactionDetailView } from "@/components/shared/transaction-detail-view";

export default async function InvestorTransactionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <TransactionDetailView
      expectedRole="INVESTOR"
      transactionId={id}
      backHref="/investor"
    />
  );
}
