import { SellerFooter } from "./seller-footer";
import { SellerHeader } from "./seller-header";
import type { Seller } from "@/features/shop/model/seller";
import { ShopPage } from "@/ui/shop-page";

type Props = {
  seller: Seller;
  children: React.ReactNode;
};

function SellerFrame({ seller, children }: Props) {
  return (
    <ShopPage header={<SellerHeader seller={seller} />} footer={<SellerFooter />}>
      {children}
    </ShopPage>
  );
}

export { SellerFrame };
