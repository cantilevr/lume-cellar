import { getSeller, SellerFrame } from "@/features/shop";

export default async function ShopLayout({ params, children }: LayoutProps<"/[address]">) {
  const { address } = await params;
  return <SellerFrame seller={await getSeller(address)}>{children}</SellerFrame>;
}
