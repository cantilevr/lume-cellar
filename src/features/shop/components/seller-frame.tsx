import { SellerFooter } from "./seller-footer";
import { type HeaderCart, SellerHeader } from "./seller-header";
import type { Seller } from "@/features/shop/model/seller";
import { ShopPage } from "@/ui/shop-page";

type Props = {
  seller: Seller;
  /** None for a seller without WhatsApp. */
  cart: HeaderCart | undefined;
  children: React.ReactNode;
};

function SellerFrame({ seller, cart, children }: Props) {
  return (
    <ShopPage header={<SellerHeader seller={seller} cart={cart} />} footer={<SellerFooter />}>
      {children}
    </ShopPage>
  );
}

export { SellerFrame };
