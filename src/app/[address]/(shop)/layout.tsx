import { notFound } from "next/navigation";
import { getSeller, SellerFrame } from "@/features/shop";

export default async function ShopLayout({ params, children }: LayoutProps<"/[address]">) {
  const { address } = await params;
  const seller = await getSeller(address);
  if (!seller) notFound();
  return <SellerFrame seller={seller}>{children}</SellerFrame>;
}
