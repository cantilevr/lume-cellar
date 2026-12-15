import type { Seller } from "@/features/shop/model/seller";
import { SiteHeader } from "@/ui/site-header";

type Props = {
  seller: Seller;
};

function SellerHeader({ seller }: Props) {
  return <SiteHeader name={seller.name} logoUrl={seller.logoUrl} />;
}

export { SellerHeader };
