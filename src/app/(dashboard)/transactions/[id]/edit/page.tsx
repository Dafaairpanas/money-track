import EditTransactionClient from "./EditTransactionClient";

export async function generateStaticParams() {
    return [{ id: 'fallback' }];
}

export default async function EditTransaction({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const resolvedParams = await params;
    return <EditTransactionClient id={resolvedParams.id} />;
}
