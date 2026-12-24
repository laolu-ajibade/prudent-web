import { TransactionDetailView } from "@/components/shared/transaction-detail-view";

export default async function InvesteeTransactionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <TransactionDetailView
      expectedRole="INVESTEE"
      transactionId={id}
      backHref="/investee"
    />
  );
}
