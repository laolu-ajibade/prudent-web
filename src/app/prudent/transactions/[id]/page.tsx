import { TransactionDetailView } from "@/components/shared/transaction-detail-view";

export default async function PrudentTransactionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <TransactionDetailView
      expectedRole="PRUDENT_ADMIN"
      transactionId={id}
      backHref="/prudent"
    />
  );
}
